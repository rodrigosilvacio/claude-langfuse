"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Msg = {
  role: "user" | "assistant";
  content: string;
  traceId?: string;
  sources?: string[];
  vote?: 0 | 1;
};

const SUGGESTIONS = [
  "O que é um trace?",
  "Como funcionam sessions?",
  "Como versionar prompts?",
  "Como coletar feedback do usuário?",
];

function newId(prefix: string) {
  return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
}

export default function Home() {
  const [userId, setUserId] = useState("");
  const [sessionId, setSessionId] = useState("");
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    // userId pseudônimo (LGPD): nunca enviamos e-mail ou nome para a Langfuse.
    let uid = localStorage.getItem("lf-lab-user");
    if (!uid) {
      uid = newId("user");
      localStorage.setItem("lf-lab-user", uid);
    }
    setUserId(uid);
    setSessionId(newId("session"));
  }, []);

  async function send(text: string) {
    const message = text.trim();
    if (!message || loading) return;
    setError("");
    setInput("");
    const history = messages.map(({ role, content }) => ({ role, content })).slice(-10);
    setMessages((m) => [...m, { role: "user", content: message }]);
    setLoading(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, sessionId, userId, history }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Erro desconhecido");
      setMessages((m) => [
        ...m,
        { role: "assistant", content: data.answer, traceId: data.traceId, sources: data.sources },
      ]);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }

  async function vote(index: number, value: 0 | 1) {
    const msg = messages[index];
    if (!msg.traceId || msg.vote !== undefined) return;
    setMessages((m) => m.map((x, i) => (i === index ? { ...x, vote: value } : x)));
    await fetch("/api/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ traceId: msg.traceId, userId, value }),
    });
  }

  return (
    <main>
      <header>
        <h1>Langfuse Lab</h1>
        <p>Assistente de exemplo instrumentado com Langfuse: traces, sessions, prompts versionados e feedback.</p>
      </header>

      <div className="meta">
        <span>user: <code>{userId}</code></span>
        <span>session: <code>{sessionId}</code></span>
        <button onClick={() => { setMessages([]); setSessionId(newId("session")); }}>Nova conversa</button>
        <Link href="/guia">Guia da Langfuse →</Link>
        <Link href="/arquitetura">Arquitetura →</Link>
        <a href="/governanca">Governança de IA →</a>
      </div>

      <section className="chat">
        {messages.length === 0 && (
          <div className="suggestions">
            {SUGGESTIONS.map((s) => (
              <button key={s} onClick={() => send(s)}>{s}</button>
            ))}
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={`msg ${m.role}`}>
            {m.content}
            {m.role === "assistant" && (
              <div className="footer">
                <button className={m.vote === 1 ? "voted" : ""} disabled={m.vote !== undefined || !m.traceId} onClick={() => vote(i, 1)} aria-label="Resposta útil">👍</button>
                <button className={m.vote === 0 ? "voted" : ""} disabled={m.vote !== undefined || !m.traceId} onClick={() => vote(i, 0)} aria-label="Resposta não útil">👎</button>
                {m.sources?.length ? <span>fontes: {m.sources.join(", ")}</span> : null}
                {m.traceId && <code title="traceId na Langfuse">{m.traceId.slice(0, 12)}…</code>}
              </div>
            )}
          </div>
        ))}
        {loading && <div className="msg assistant">Pensando…</div>}
        {error && <div className="error">{error}</div>}
      </section>

      <form onSubmit={(e) => { e.preventDefault(); send(input); }}>
        <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Pergunte algo sobre Langfuse…" />
        <button className="primary" disabled={loading || !input.trim()}>Enviar</button>
      </form>
    </main>
  );
}
