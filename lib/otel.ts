/**
 * Setup do OpenTelemetry + Langfuse.
 *
 * O SDK TypeScript da Langfuse (v6) é construído sobre OpenTelemetry: o
 * LangfuseSpanProcessor recebe os spans e os envia para a Langfuse.
 *
 * Guardamos o processor em globalThis para que o instrumentation.ts do Next.js,
 * as rotas de API e os scripts de linha de comando compartilhem a MESMA instância
 * (necessário para o forceFlush() funcionar em ambiente serverless).
 */
import { LangfuseSpanProcessor } from "@langfuse/otel";
import { NodeTracerProvider } from "@opentelemetry/sdk-trace-node";
import { maskDeep } from "./mask";

type GlobalWithLangfuse = typeof globalThis & {
  __langfuseSpanProcessor?: LangfuseSpanProcessor;
  __langfuseTracerProvider?: NodeTracerProvider;
};

const g = globalThis as GlobalWithLangfuse;

export function initTracing(): LangfuseSpanProcessor {
  if (g.__langfuseSpanProcessor) return g.__langfuseSpanProcessor;

  const processor = new LangfuseSpanProcessor({
    // Credenciais e host vêm de LANGFUSE_PUBLIC_KEY, LANGFUSE_SECRET_KEY e LANGFUSE_BASE_URL.
    // Ambiente (production/preview/development) vem de LANGFUSE_TRACING_ENVIRONMENT.
    // Release: usamos o commit da Vercel quando existir, para comparar versões no dashboard.
    release: process.env.LANGFUSE_RELEASE ?? process.env.VERCEL_GIT_COMMIT_SHA,
    // LGPD: mascara e-mail, CPF, CNPJ, telefone e cartão antes de exportar.
    mask: ({ data }) => maskDeep(data),
  });

  const provider = new NodeTracerProvider({ spanProcessors: [processor] });
  provider.register();

  g.__langfuseSpanProcessor = processor;
  g.__langfuseTracerProvider = provider;
  return processor;
}

/** Garante que os spans pendentes foram enviados (use no fim de requests e scripts). */
export async function flushTracing(): Promise<void> {
  await g.__langfuseSpanProcessor?.forceFlush();
}

export async function shutdownTracing(): Promise<void> {
  await g.__langfuseTracerProvider?.shutdown();
}
