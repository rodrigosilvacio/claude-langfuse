import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Guia da Langfuse | Langfuse Lab",
  description: "Tudo o que dá para fazer com a Langfuse e como testar cada recurso neste laboratório",
};

type Status = "pronto" | "na-ui" | "script";

type Feature = {
  name: string;
  what: string;
  howHere: string;
  where: string;
  status: Status;
};

type Group = { title: string; question: string; features: Feature[] };

const STATUS_LABEL: Record<Status, string> = {
  pronto: "Pronto no lab",
  script: "Via script",
  "na-ui": "Configurar na Langfuse",
};

const GROUPS: Group[] = [
  {
    title: "1. Observabilidade",
    question: "O que a IA fez, quanto custou e onde falhou?",
    features: [
      {
        name: "Traces",
        what: "Registro de cada execução: entrada, saída, etapas, tempo de cada uma e erros.",
        howHere: "Faça uma pergunta no chat. Cada turno vira um trace chat-turn.",
        where: "Tracing",
        status: "pronto",
      },
      {
        name: "Tipos de observação",
        what: "Cada etapa tem um tipo (generation, retriever, guardrail, tool, agent) para filtrar e avaliar.",
        howHere: "Abra um trace e veja check-input, retrieve-context e generate-response.",
        where: "Tracing > trace > árvore e Agent Graph",
        status: "pronto",
      },
      {
        name: "Custo e tokens",
        what: "Tokens e custo em dólar por chamada, calculados pelo nome do modelo.",
        howHere: "Abra a generation generate-response de qualquer trace.",
        where: "Tracing > generation",
        status: "pronto",
      },
      {
        name: "Sessions",
        what: "Agrupa os traces de uma conversa e reproduz o diálogo turno a turno.",
        howHere: "Faça 3 perguntas seguidas. Use \"Nova conversa\" para abrir outra sessão.",
        where: "Sessions",
        status: "pronto",
      },
      {
        name: "Users",
        what: "Uso, custo e qualidade por usuário.",
        howHere: "Use o chat em duas janelas anônimas: cada uma gera um userId pseudônimo.",
        where: "Users",
        status: "pronto",
      },
      {
        name: "Ambientes e releases",
        what: "Separa development, preview e production, e compara versões do app pelo commit.",
        howHere: "Teste local e na Vercel. O commit da Vercel vira o release.",
        where: "Seletor de environment no topo; filtro release",
        status: "pronto",
      },
      {
        name: "Mascaramento (LGPD)",
        what: "Remove dados pessoais antes de saírem da sua aplicação.",
        howHere: "Envie uma mensagem com e-mail, CPF ou telefone falsos.",
        where: "Input do trace mostra [EMAIL], [CPF], [TELEFONE]",
        status: "pronto",
      },
    ],
  },
  {
    title: "2. Prompt Management",
    question: "Como mudar o comportamento da IA sem fazer deploy?",
    features: [
      {
        name: "Versões e labels",
        what: "Prompts versionados fora do código; o label production define qual versão o app usa.",
        howHere: "Edite assistente-langfuse, publique a v2 com label production e pergunte de novo (cache de 60 s).",
        where: "Prompts",
        status: "pronto",
      },
      {
        name: "Config do prompt",
        what: "Modelo, temperatura e limite de tokens vivem junto com o prompt.",
        howHere: "Altere o config da nova versão (ex.: temperature 0.7) e veja a mudança na generation.",
        where: "Prompts > versão > Config",
        status: "pronto",
      },
      {
        name: "Prompt ligado ao trace",
        what: "Mostra qual versão gerou cada resposta e as métricas de cada versão.",
        howHere: "Abra uma generation: aparece assistente-langfuse com o número da versão.",
        where: "Generation e Prompts > Metrics",
        status: "pronto",
      },
      {
        name: "Playground",
        what: "Testa variações de prompt e modelo antes de publicar.",
        howHere: "Abra o prompt e clique em Playground.",
        where: "Prompts > Playground",
        status: "na-ui",
      },
      {
        name: "Teste A/B de prompts",
        what: "Divide o tráfego entre duas versões e compara os resultados.",
        howHere: "Publique duas versões com labels diferentes e alterne o LANGFUSE_PROMPT_LABEL entre deploys.",
        where: "Prompts > Metrics",
        status: "na-ui",
      },
    ],
  },
  {
    title: "3. Avaliação de qualidade",
    question: "As respostas estão boas? Estão melhorando?",
    features: [
      {
        name: "Feedback do usuário",
        what: "Polegar para cima ou para baixo vira um score ligado ao trace.",
        howHere: "Clique 👍 ou 👎 em uma resposta.",
        where: "Score user-feedback no trace; tela Scores",
        status: "pronto",
      },
      {
        name: "Anotação humana",
        what: "Especialistas revisam traces e dão notas em filas de anotação.",
        howHere: "Crie uma Annotation Queue, adicione traces e avalie.",
        where: "Annotation Queues",
        status: "na-ui",
      },
      {
        name: "LLM-as-a-Judge",
        what: "Um LLM avalia automaticamente cada resposta (fidelidade, relevância, tom).",
        howHere: "Crie um avaliador para a observação generate-response.",
        where: "Evaluators > New",
        status: "na-ui",
      },
      {
        name: "Datasets",
        what: "Perguntas de referência com a resposta esperada, para testar regressões.",
        howHere: "Rode npm run experiment: cria o dataset assistente-langfuse-qa.",
        where: "Datasets",
        status: "script",
      },
      {
        name: "Experiments",
        what: "Roda o app sobre o dataset e compara versões de prompt ou modelo lado a lado.",
        howHere: "Rode npm run experiment com LANGFUSE_PROMPT_LABEL=production e depois staging.",
        where: "Datasets > Runs",
        status: "script",
      },
    ],
  },
  {
    title: "4. Gestão e decisão",
    question: "Como acompanhar custo, qualidade e adoção?",
    features: [
      {
        name: "Dashboards",
        what: "Gráficos de custo, latência, volume e scores, filtrados por ambiente, usuário ou metadata.",
        howHere: "Crie um dashboard com custo diário, taxa de 👍 e latência p95 em production.",
        where: "Dashboards",
        status: "na-ui",
      },
      {
        name: "API, CLI e MCP",
        what: "Acesso programático a traces, prompts, datasets e scores para relatórios e agentes.",
        howHere: "Use npx @langfuse/cli ou a skill em .claude/skills/langfuse com o Claude Code.",
        where: "Settings > API Keys",
        status: "na-ui",
      },
      {
        name: "Webhooks de prompts",
        what: "Avisa o Slack ou outro sistema quando um prompt muda.",
        howHere: "Configure um webhook para eventos de prompt.",
        where: "Prompts > Webhooks",
        status: "na-ui",
      },
    ],
  },
];

const QUICK_PATH = [
  "Faça 3 perguntas no chat e clique 👍 em uma delas.",
  "Na Langfuse, abra Tracing e depois Sessions.",
  "Edite o prompt, publique a v2 e pergunte de novo.",
  "Crie um avaliador LLM-as-a-Judge para generate-response.",
  "Monte um dashboard de custo e qualidade em production.",
];

export default function Guia() {
  return (
    <main className="guide">
      <header>
        <Link href="/" className="back">← Voltar ao chat</Link>
        <h1>O que dá para fazer com a Langfuse</h1>
        <p>
          A Langfuse é a torre de controle de aplicações de IA: mostra o que aconteceu (observabilidade),
          controla como a IA se comporta (prompts) e mede se está bom (avaliação).
        </p>
      </header>

      <section className="quick">
        <h2>Roteiro de 15 minutos</h2>
        <ol>
          {QUICK_PATH.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </section>

      {GROUPS.map((group) => (
        <section key={group.title} className="group">
          <h2>{group.title}</h2>
          <p className="question">{group.question}</p>
          <div className="cards">
            {group.features.map((f) => (
              <article key={f.name} className="card">
                <div className="card-head">
                  <h3>{f.name}</h3>
                  <span className={`badge ${f.status}`}>{STATUS_LABEL[f.status]}</span>
                </div>
                <p>{f.what}</p>
                <dl>
                  <dt>Teste aqui</dt>
                  <dd>{f.howHere}</dd>
                  <dt>Onde ver</dt>
                  <dd>{f.where}</dd>
                </dl>
              </article>
            ))}
          </div>
        </section>
      ))}

      <footer className="guide-footer">
        Documentação oficial: <a href="https://langfuse.com/docs" target="_blank" rel="noreferrer">langfuse.com/docs</a>.
        Para ver como o lab usa cada recurso, veja a <Link href="/arquitetura">arquitetura</Link>.
        Para a visão executiva, leia <a href="/governanca">governança de IA com a Langfuse</a>.
      </footer>
    </main>
  );
}
