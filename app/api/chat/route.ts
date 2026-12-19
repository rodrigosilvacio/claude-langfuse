import { after } from "next/server";
import { z } from "zod";
import { handleChatTurn } from "@/lib/assistant";
import { flushTracing, initTracing } from "@/lib/otel";
import { maskText } from "@/lib/mask";
import { getSupabase } from "@/lib/supabase";

export const runtime = "nodejs";

const Body = z.object({
  message: z.string().trim().min(1).max(2000),
  sessionId: z.string().min(1).max(100),
  userId: z.string().min(1).max(100),
  history: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(4000) }))
    .max(20)
    .default([]),
});

export async function POST(req: Request) {
  initTracing(); // idempotente: garante o tracing mesmo se o instrumentation.ts não rodou

  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: "Requisição inválida", details: parsed.error.issues }, { status: 400 });
  }
  const { message, sessionId, userId, history } = parsed.data;

  try {
    const result = await handleChatTurn({ message, sessionId, userId, history });

    after(async () => {
      // Persiste a conversa (já mascarada) se o Supabase estiver configurado.
      const supabase = getSupabase();
      if (supabase) {
        const { error } = await supabase.from("messages").insert([
          { session_id: sessionId, user_id: userId, role: "user", content: maskText(message), trace_id: result.traceId },
          { session_id: sessionId, user_id: userId, role: "assistant", content: result.answer, trace_id: result.traceId },
        ]);
        if (error) console.error("[supabase] erro ao salvar mensagens:", error.message);
      }
    });

    return Response.json(result);
  } catch (err) {
    console.error("[chat] erro:", err);
    return Response.json({ error: "Falha ao gerar resposta" }, { status: 500 });
  } finally {
    // Serverless (Vercel): envia os spans antes da função congelar.
    after(flushTracing);
  }
}
