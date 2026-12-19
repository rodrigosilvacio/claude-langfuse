import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Pacotes de OpenTelemetry/Langfuse rodam melhor sem bundling no servidor.
  serverExternalPackages: [
    "@langfuse/otel",
    "@langfuse/tracing",
    "@opentelemetry/sdk-trace-node",
  ],
};

export default nextConfig;
