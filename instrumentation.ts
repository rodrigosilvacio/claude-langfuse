// Hook oficial do Next.js: roda uma vez quando o servidor sobe.
// https://nextjs.org/docs/app/guides/instrumentation
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { initTracing } = await import("./lib/otel");
    initTracing();
  }
}
