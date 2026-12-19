-- Langfuse Lab: esquema mínimo no Supabase (opcional).
-- Rode no SQL Editor do Supabase ou com: supabase db push

-- Base de conhecimento com busca full-text em português (RAG simples, sem embeddings).
create table if not exists public.knowledge_base (
  id text primary key,
  title text not null,
  content text not null,
  fts tsvector generated always as (to_tsvector('portuguese', title || ' ' || content)) stored
);
create index if not exists knowledge_base_fts_idx on public.knowledge_base using gin (fts);

-- Histórico das conversas (conteúdo já mascarado pelo app). trace_id liga à Langfuse.
create table if not exists public.messages (
  id bigint generated always as identity primary key,
  session_id text not null,
  user_id text not null,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  trace_id text,
  created_at timestamptz not null default now()
);
create index if not exists messages_session_idx on public.messages (session_id, created_at);

-- Feedback do usuário (espelho do score "user-feedback" na Langfuse).
create table if not exists public.feedback (
  trace_id text primary key,
  user_id text not null,
  value smallint not null check (value in (0, 1)),
  comment text,
  created_at timestamptz not null default now()
);

-- Segurança: RLS ligado e nenhuma policy pública.
-- O app acessa apenas pelo servidor com a service role key (que ignora RLS).
alter table public.knowledge_base enable row level security;
alter table public.messages enable row level security;
alter table public.feedback enable row level security;

-- Seed da base de conhecimento (mesmo conteúdo de lib/knowledge.ts).
insert into public.knowledge_base (id, title, content) values
  ('trace', 'Trace', 'Um trace representa uma unidade de trabalho completa, por exemplo um turno de conversa do chatbot. Ele agrupa observações como spans, generations, tools e retrievers.'),
  ('session', 'Session', 'Sessions agrupam vários traces de uma mesma conversa usando o mesmo sessionId. Na tela Sessions da Langfuse é possível reproduzir a conversa inteira.'),
  ('generation', 'Generation', 'Generation é a observação de uma chamada de LLM. Ela registra modelo, prompt, resposta, tokens, custo e latência. O custo é calculado a partir do nome do modelo e do uso de tokens.'),
  ('prompt-management', 'Prompt Management', 'Prompt Management versiona prompts fora do código. Cada versão pode receber labels como production e staging. O app busca o prompt pelo nome e label, e a generation fica ligada à versão usada.'),
  ('scores', 'Scores e feedback', 'Scores medem qualidade. Podem vir de feedback do usuário (polegar para cima ou para baixo), de avaliações humanas na UI ou de avaliadores LLM-as-a-judge. São ligados a um trace pelo traceId.'),
  ('datasets', 'Datasets e Experiments', 'Datasets guardam pares de entrada e saída esperada. Experiments rodam a aplicação sobre um dataset e comparam versões de prompt ou modelo com avaliadores automáticos.'),
  ('lgpd', 'Mascaramento e LGPD', 'O LangfuseSpanProcessor aceita uma função mask que remove dados pessoais (e-mail, CPF, telefone) antes do envio. Use userId pseudônimo em vez de e-mail ou nome.'),
  ('cost', 'Custos e dashboards', 'A Langfuse calcula custo por modelo, usuário, sessão e feature. Dashboards customizados filtram por nome de trace, metadata, ambiente e release.')
on conflict (id) do update set title = excluded.title, content = excluded.content;
