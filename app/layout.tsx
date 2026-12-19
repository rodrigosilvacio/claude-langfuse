import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Langfuse Lab",
  description: "Projeto modelo para testar tracing, sessions, prompts, scores e experimentos com Langfuse",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
