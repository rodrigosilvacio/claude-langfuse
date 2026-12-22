import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Arquitetura | Langfuse Lab",
  description: "Mapa do Langfuse Lab: componentes, um turno de chat passo a passo e o caminho do dado do usuário",
};

type Diagram = { file: string; title: string; question: string; takeaway: string; height: number };

const DIAGRAMS: Diagram[] = [
  {
    file: "visao-geral.html",
    title: "1. Visão geral",
    question: "Quais peças existem e como se conectam?",
    takeaway:
      "O servidor na Vercel orquestra tudo: protege a entrada, busca contexto, pega o prompt na Langfuse, chama a OpenAI e envia o trace depois de responder.",
    height: 1270,
  },
  {
    file: "turno-de-chat.html",
    title: "2. Um turno de chat",
    question: "O que acontece, em ordem, quando alguém faz uma pergunta?",
    takeaway:
      "Cada etapa vira parte do mesmo trace. O envio para a Langfuse acontece depois da resposta, então a observabilidade não deixa o usuário esperando.",
    height: 1290,
  },
  {
    file: "dados-lgpd.html",
    title: "3. Para onde vai o dado",
    question: "Onde o dado pessoal é protegido e onde ainda não é?",
    takeaway:
      "Langfuse e banco recebem a pergunta mascarada. Dois pontos de atenção: a OpenAI recebe o texto original e a resposta é salva sem máscara.",
    height: 1320,
  },
];

export default function ArquiteturaPage() {
  return (
    <main className="guide">
      <header>
        <Link href="/" className="back">← Voltar ao chat</Link>
        <h1>Como o Langfuse Lab funciona</h1>
        <p>
          Três mapas gerados a partir do código com o Archify. Cada caixa aponta para o arquivo e a linha que
          comprovam o que ela mostra. Clique em um componente para ver os detalhes e o código de origem.
        </p>
      </header>

      {DIAGRAMS.map((d) => (
        <section key={d.file} className="diagram">
          <div className="diagram-head">
            <div>
              <h2>{d.title}</h2>
              <p className="question">{d.question}</p>
            </div>
            <a href={`/arquitetura/${d.file}`} target="_blank" rel="noreferrer">Abrir em tela cheia ↗</a>
          </div>
          <p className="takeaway">{d.takeaway}</p>
          <iframe src={`/arquitetura/${d.file}`} title={d.title} loading="lazy" style={{ height: d.height }} />
        </section>
      ))}

      <footer className="guide-footer">
        Diagramas gerados com <a href="https://github.com/tt-a1i/archify" target="_blank" rel="noreferrer">Archify</a> (Apache-2.0).
        Fontes em <code>docs/arquitetura/</code>. Veja também o <Link href="/guia">Guia da Langfuse</Link>.
      </footer>
    </main>
  );
}
