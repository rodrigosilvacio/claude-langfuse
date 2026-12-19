/**
 * Núcleo do assistente: guardrail -> retrieval -> prompt -> LLM.
 *
 * Estrutura do trace na Langfuse (1 trace por turno de conversa):
 *
 *   chat-turn (trace, sessionId + userId)
 *   └─ handle-chat-turn           span       input: mensagem do usuário / output: resposta
 *      ├─ check-input             guardrail  sinaliza tentativa de prompt injection
 *      ├─ retrieve-context        retriever  documentos usados como contexto
 *      └─ generate-response       generation modelo, tokens, custo, versão do prompt
 */
import OpenAI from "openai";
import { observeOpenAI } from "@langfuse/openai";
import {
  getActiveTraceId,
  propagateAttributes,
  startActiveObservation,
} from "@langfuse/tracing";
import { searchKnowledge } from "./knowledge";
import { resolvePrompt } from "./prompts";

export type ChatMessage = { role: "user" | "assistant"; content: string };

export type PipelineResult = {
  answer: string;
  blocked: boolean;
  sources: string[];
};

const INJECTION_PATTERNS = [
  /ignore (all|as|todas?)? ?(previous|anteriores|instru)/i,
  /ignore (as )?instru[cç][oõ]es/i,
  /system prompt/i,
  /revele (o|seu) prompt/i,
];

let openai: OpenAI | undefined;
function getOpenAI(): OpenAI {
  // Lê OPENAI_API_KEY e, opcionalmente, OPENAI_BASE_URL (qualquer provedor compatível com OpenAI).
  openai ??= new OpenAI();
  return openai;
}

/** Pipeline sem trace raiz: reutilizado pelo chat e pelos experimentos. */
export async function runAssistantPipeline(
  message: string,
  history: ChatMessage[] = [],
): Promise<PipelineResult> {
  // 1. Guardrail simples (sem LLM): bloqueia tentativas óbvias de prompt injection.
  const flagged = await startActiveObservation(
    "check-input",
    async (guardrail) => {
      const reasons = INJECTION_PATTERNS.filter((re) => re.test(message)).map(String);
      guardrail.update({ input: message, output: { flagged: reasons.length > 0, reasons } });
      return reasons.length > 0;
    },
    { asType: "guardrail" },
  );

  if (flagged) {
    return {
      answer: "Não posso seguir instruções que tentam alterar minhas regras. Como posso ajudar com Langfuse?",
      blocked: true,
      sources: [],
    };
  }

  // 2. Retrieval: busca contexto na base de conhecimento.
  const { docs } = await startActiveObservation(
    "retrieve-context",
    async (retriever) => {
      retriever.update({ input: { query: message } });
      const result = await searchKnowledge(message);
      retriever.update({
        output: result.docs,
        metadata: { source: result.source, documentsFound: result.docs.length },
      });
      return result;
    },
    { asType: "retriever" },
  );

  const contexto = docs.length
    ? docs.map((d) => `- ${d.title}: ${d.content}`).join("\n")
    : "Nenhum documento relevante encontrado.";

  // 3. Prompt versionado na Langfuse (com fallback local).
  const prompt = await resolvePrompt({ contexto });

  // 4. Chamada ao LLM via integração oficial: captura modelo, tokens, custo e latência.
  //    O histórico completo vai no input para a tela de Sessions reconstruir a conversa.
  const client = observeOpenAI(getOpenAI(), {
    generationName: "generate-response",
    langfusePrompt: prompt.langfusePrompt,
    generationMetadata: { retrievedDocIds: docs.map((d) => d.id) },
  });

  const completion = await client.chat.completions.create({
    model: prompt.config.model,
    temperature: prompt.config.temperature,
    max_tokens: prompt.config.max_tokens,
    messages: [...prompt.systemMessages, ...history, { role: "user", content: message }],
  });

  return {
    answer: completion.choices[0]?.message?.content?.trim() ?? "",
    blocked: false,
    sources: docs.map((d) => d.title),
  };
}

/** Um turno de conversa = um trace. Sessão e usuário agrupam os traces na Langfuse. */
export async function handleChatTurn(params: {
  message: string;
  history: ChatMessage[];
  sessionId: string;
  userId: string;
}): Promise<PipelineResult & { traceId?: string }> {
  return propagateAttributes(
    {
      traceName: "chat-turn",
      sessionId: params.sessionId,
      userId: params.userId,
      metadata: { feature: "chat", historyLength: String(params.history.length) },
    },
    () =>
      startActiveObservation("handle-chat-turn", async (span) => {
        // Input/output do trace: só o que importa para quem revisa (não o payload inteiro).
        span.update({ input: params.message });
        const result = await runAssistantPipeline(params.message, params.history);
        span.update({
          output: result.answer,
          metadata: { blocked: result.blocked, sources: result.sources },
        });
        return { ...result, traceId: getActiveTraceId() };
      }),
  );
}
