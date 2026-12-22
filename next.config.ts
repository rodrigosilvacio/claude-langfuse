import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Pacotes de OpenTelemetry/Langfuse rodam melhor sem bundling no servidor.
  serverExternalPackages: [
    "@langfuse/otel",
    "@langfuse/tracing",
    "@opentelemetry/sdk-trace-node",
  ],
  // Explainer gerado com Archify: arquivo HTML autocontido em public/explainers.
  async rewrites() {
    return [{ source: "/governanca", destination: "/explainers/governanca-ia.html" }];
  },
};

export default nextConfig;
