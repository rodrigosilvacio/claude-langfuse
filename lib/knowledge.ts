/**
 * Base de conhecimento do assistente (RAG simples).
 * - Com Supabase: busca full-text na tabela `knowledge_base` (Postgres, dicionário portuguese).
 * - Sem Supabase: busca por palavras-chave nesta lista local.
 */
import { getSupabase } from "./supabase";

export type KnowledgeDoc = { id: string; title: string; content: string };

export const LOCAL_DOCS: KnowledgeDoc[] = [
  {
    id: "trace",
    title: "Trace",
    content:
      "Um trace representa uma unidade de trabalho completa, por exemplo um turno de conversa do chatbot. Ele agrupa observações como spans, generations, tools e retrievers.",
  },
  {
    id: "session",
    title: "Session",
    content:
      "Sessions agrupam vários traces de uma mesma conversa usando o mesmo sessionId. Na tela Sessions da Langfuse é possível reproduzir a conversa inteira.",
  },
  {
    id: "generation",
    title: "Generation",
    content:
      "Generation é a observação de uma chamada de LLM. Ela registra modelo, prompt, resposta, tokens, custo e latência. O custo é calculado a partir do nome do modelo e do uso de tokens.",
  },
  {
    id: "prompt-management",
    title: "Prompt Management",
    content:
      "Prompt Management versiona prompts fora do código. Cada versão pode receber labels como production e staging. O app busca o prompt pelo nome e label, e a generation fica ligada à versão usada.",
  },
  {
    id: "scores",
    title: "Scores e feedback",
    content:
      "Scores medem qualidade. Podem vir de feedback do usuário (polegar para cima ou para baixo), de avaliações humanas na UI ou de avaliadores LLM-as-a-judge. São ligados a um trace pelo traceId.",
  },
  {
    id: "datasets",
    title: "Datasets e Experiments",
    content:
      "Datasets guardam pares de entrada e saída esperada. Experiments rodam a aplicação sobre um dataset e comparam versões de prompt ou modelo com avaliadores automáticos.",
  },
  {
    id: "lgpd",
    title: "Mascaramento e LGPD",
    content:
      "O LangfuseSpanProcessor aceita uma função mask que remove dados pessoais (e-mail, CPF, telefone) antes do envio. Use userId pseudônimo em vez de e-mail ou nome.",
  },
  {
    id: "cost",
    title: "Custos e dashboards",
    content:
      "A Langfuse calcula custo por modelo, usuário, sessão e feature. Dashboards customizados filtram por nome de trace, metadata, ambiente e release.",
  },
];

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length > 2);
}

function searchLocal(query: string, limit: number): KnowledgeDoc[] {
  const terms = new Set(tokenize(query));
  return LOCAL_DOCS.map((doc) => ({
    doc,
    score: tokenize(`${doc.title} ${doc.content}`).filter((t) => terms.has(t)).length,
  }))
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((r) => r.doc);
}

export async function searchKnowledge(
  query: string,
  limit = 3,
): Promise<{ source: "supabase" | "local"; docs: KnowledgeDoc[] }> {
  const supabase = getSupabase();
  if (supabase) {
    const { data, error } = await supabase
      .from("knowledge_base")
      .select("id, title, content")
      .textSearch("fts", tokenize(query).join(" | "), { config: "portuguese" })
      .limit(limit);
    if (!error && data) return { source: "supabase", docs: data as KnowledgeDoc[] };
    console.warn("[knowledge] Supabase falhou, usando base local:", error?.message);
  }
  return { source: "local", docs: searchLocal(query, limit) };
}
