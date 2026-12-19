/**
 * Cliente Langfuse (prompts, scores, datasets, experimentos).
 * O tracing em si é feito pelo OpenTelemetry (ver lib/otel.ts).
 */
import { LangfuseClient } from "@langfuse/client";

const g = globalThis as typeof globalThis & { __langfuseClient?: LangfuseClient };

export function getLangfuse(): LangfuseClient {
  // Lê LANGFUSE_PUBLIC_KEY, LANGFUSE_SECRET_KEY e LANGFUSE_BASE_URL do ambiente.
  g.__langfuseClient ??= new LangfuseClient();
  return g.__langfuseClient;
}

export function isLangfuseConfigured(): boolean {
  return Boolean(process.env.LANGFUSE_PUBLIC_KEY && process.env.LANGFUSE_SECRET_KEY);
}
