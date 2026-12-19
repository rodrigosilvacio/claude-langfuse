/**
 * Cria (ou adiciona nova versão de) o prompt do assistente na Langfuse com label "production".
 * Uso: npm run seed:prompt
 *
 * Depois, edite o prompt na UI da Langfuse, publique uma nova versão e veja o app
 * usar a nova versão sem deploy (cache de 60s).
 */
import { getLangfuse, isLangfuseConfigured } from "../lib/langfuse";
import { FALLBACK_CONFIG, FALLBACK_MESSAGES, PROMPT_LABEL, PROMPT_NAME } from "../lib/prompts";

async function main() {
  if (!isLangfuseConfigured()) throw new Error("Defina LANGFUSE_PUBLIC_KEY e LANGFUSE_SECRET_KEY no .env.local");

  const prompt = await getLangfuse().prompt.create({
    name: PROMPT_NAME,
    type: "chat",
    prompt: FALLBACK_MESSAGES as Array<{ role: string; content: string }>,
    labels: [PROMPT_LABEL],
    config: FALLBACK_CONFIG,
    commitMessage: "Seed inicial via scripts/seed-prompt.ts",
  });

  console.log(`Prompt "${prompt.name}" criado na versão ${prompt.version} com label "${PROMPT_LABEL}".`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
