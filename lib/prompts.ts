/**
 * Prompt Management: o prompt do assistente vive na Langfuse (versionado, com labels)
 * e o código mantém apenas um fallback para garantir disponibilidade.
 *
 * Crie o prompt na Langfuse com: npm run seed:prompt
 */
import type OpenAI from "openai";
import { getLangfuse, isLangfuseConfigured } from "./langfuse";

export const PROMPT_NAME = "assistente-langfuse";
export const PROMPT_LABEL = process.env.LANGFUSE_PROMPT_LABEL ?? "production";

export type PromptConfig = { model: string; temperature: number; max_tokens: number };

export const FALLBACK_CONFIG: PromptConfig = {
  model: process.env.OPENAI_MODEL ?? "gpt-4o-mini",
  temperature: 0.2,
  max_tokens: 500,
};

export const FALLBACK_MESSAGES = [
  {
    role: "system",
    content: [
      "Você é um assistente que ensina Langfuse e observabilidade de IA para líderes e times de tecnologia.",
      "Responda em português do Brasil, de forma direta e prática, em no máximo 5 frases.",
      "Use o contexto abaixo como fonte principal. Se o contexto não cobrir a pergunta, diga isso claramente.",
      "",
      "Contexto:",
      "{{contexto}}",
    ].join("\n"),
  },
];

export type ResolvedPrompt = {
  systemMessages: OpenAI.ChatCompletionMessageParam[];
  config: PromptConfig;
  /** Referência usada para ligar a generation à versão do prompt na Langfuse. */
  langfusePrompt?: { name: string; version: number; isFallback: boolean };
};

export async function resolvePrompt(variables: { contexto: string }): Promise<ResolvedPrompt> {
  if (!isLangfuseConfigured()) {
    return {
      systemMessages: FALLBACK_MESSAGES.map((m) => ({
        role: "system" as const,
        content: m.content.replace("{{contexto}}", variables.contexto),
      })),
      config: FALLBACK_CONFIG,
    };
  }

  const prompt = await getLangfuse().prompt.get(PROMPT_NAME, {
    type: "chat",
    label: PROMPT_LABEL,
    cacheTtlSeconds: 60,
    fallback: FALLBACK_MESSAGES,
  });

  return {
    // Langfuse aceita roles arbitrários; aqui o cast para o tipo da OpenAI é intencional.
    systemMessages: prompt.compile(variables) as OpenAI.ChatCompletionMessageParam[],
    config: { ...FALLBACK_CONFIG, ...((prompt.config ?? {}) as Partial<PromptConfig>) },
    langfusePrompt: { name: prompt.name, version: prompt.version, isFallback: prompt.isFallback },
  };
}
