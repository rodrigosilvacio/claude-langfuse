/**
 * Mascaramento de dados pessoais (LGPD) antes de qualquer dado sair para a Langfuse.
 *
 * É aplicado pelo LangfuseSpanProcessor ao input, output e metadata de toda observação.
 * Também é usado antes de persistir mensagens no Supabase.
 */

const PATTERNS: Array<[RegExp, string]> = [
  // E-mail
  [/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, "[EMAIL]"],
  // CPF: 000.000.000-00 ou 00000000000
  [/\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/g, "[CPF]"],
  // CNPJ: 00.000.000/0000-00
  [/\b\d{2}\.?\d{3}\.?\d{3}\/?\d{4}-?\d{2}\b/g, "[CNPJ]"],
  // Cartão de crédito (16 dígitos com ou sem separador)
  [/\b(?:\d{4}[- ]?){3}\d{4}\b/g, "[CARTAO]"],
  // Telefone BR: +55 (11) 91234-5678, 11 91234-5678, 1134567890
  [/(?:\+?55\s?)?\(?\b\d{2}\)?\s?9?\d{4}[-\s]?\d{4}\b/g, "[TELEFONE]"],
];

export function maskText(text: string): string {
  return PATTERNS.reduce((acc, [re, label]) => acc.replace(re, label), text);
}

/** Mascara strings em qualquer profundidade (strings, arrays e objetos). */
export function maskDeep<T>(data: T): T {
  if (typeof data === "string") return maskText(data) as T;
  if (Array.isArray(data)) return data.map((d) => maskDeep(d)) as T;
  if (data && typeof data === "object") {
    return Object.fromEntries(
      Object.entries(data as Record<string, unknown>).map(([k, v]) => [k, maskDeep(v)]),
    ) as T;
  }
  return data;
}
