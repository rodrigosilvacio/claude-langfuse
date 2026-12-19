import { after } from "next/server";
import { z } from "zod";
import { getLangfuse, isLangfuseConfigured } from "@/lib/langfuse";
import { maskText } from "@/lib/mask";
import { getSupabase } from "@/lib/supabase";

export const runtime = "nodejs";

const Body = z.object({
  traceId: z.string().min(1),
  userId: z.string().min(1).max(100),
  value: z.union([z.literal(0), z.literal(1)]),
  comment: z.string().max(1000).optional(),
});

/** Feedback do usuário (polegar) vira um Score BOOLEAN ligado ao trace da resposta. */
export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: "Requisição inválida" }, { status: 400 });
  }
  const { traceId, userId, value, comment } = parsed.data;
  const safeComment = comment ? maskText(comment) : undefined;

  if (isLangfuseConfigured()) {
    const langfuse = getLangfuse();
    langfuse.score.create({
      traceId,
      name: "user-feedback",
      value,
      dataType: "BOOLEAN",
      comment: safeComment,
      metadata: { userId },
    });
    after(() => langfuse.score.flush());
  }

  const supabase = getSupabase();
  if (supabase) {
    after(async () => {
      const { error } = await supabase
        .from("feedback")
        .upsert({ trace_id: traceId, user_id: userId, value, comment: safeComment }, { onConflict: "trace_id" });
      if (error) console.error("[supabase] erro ao salvar feedback:", error.message);
    });
  }

  return Response.json({ ok: true });
}
