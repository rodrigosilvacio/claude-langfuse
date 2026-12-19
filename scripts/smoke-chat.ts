/**
 * Teste rápido sem subir o Next.js: simula 2 turnos de uma conversa (mesma session)
 * e imprime os traceIds. Uso: npm run smoke
 */
import { initTracing, shutdownTracing } from "../lib/otel";
import { handleChatTurn, type ChatMessage } from "../lib/assistant";

initTracing();

async function main() {
  const sessionId = `smoke-${Date.now()}`;
  const userId = "user-smoke";
  const history: ChatMessage[] = [];

  for (const message of [
    "O que é um trace? Meu e-mail é joao@empresa.com e meu CPF 123.456.789-09",
    "E como agrupo vários traces da mesma conversa?",
  ]) {
    const result = await handleChatTurn({ message, history, sessionId, userId });
    console.log(`\n> ${message}\n${result.answer}\ntraceId: ${result.traceId}`);
    history.push({ role: "user", content: message }, { role: "assistant", content: result.answer });
  }

  await shutdownTracing(); // envia os spans pendentes
  console.log(`\nVeja a sessão "${sessionId}" em Sessions na Langfuse.`);
}

main().catch(async (err) => {
  console.error(err);
  await shutdownTracing();
  process.exit(1);
});
