/**
 * Diagnóstico de configuração: GET /api/health
 * Nunca devolve valores de chaves, só se existem, se o formato parece certo e se autenticam.
 */
import OpenAI from "openai";
import { getSupabase } from "@/lib/supabase";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function check<T>(fn: () => Promise<T>): Promise<{ ok: boolean; error?: string }> {
  try {
    await fn();
    return { ok: true };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    // remove qualquer coisa que pareça chave antes de devolver
    return { ok: false, error: message.replace(/(sk|pk)-[A-Za-z0-9_-]{6,}/g, "$1-***").slice(0, 200) };
  }
}

export async function GET() {
  const publicKey = process.env.LANGFUSE_PUBLIC_KEY ?? "";
  const secretKey = process.env.LANGFUSE_SECRET_KEY ?? "";
  const baseUrl = process.env.LANGFUSE_BASE_URL ?? "https://cloud.langfuse.com";

  const langfuseAuth = await check(async () => {
    const res = await fetch(`${baseUrl}/api/public/projects`, {
      headers: { Authorization: `Basic ${Buffer.from(`${publicKey}:${secretKey}`).toString("base64")}` },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
  });

  const openaiAuth = process.env.OPENAI_API_KEY
    ? await check(() => new OpenAI().models.list())
    : { ok: false, error: "OPENAI_API_KEY ausente" };

  const supabase = getSupabase();
  const supabaseCheck = supabase
    ? await check(async () => {
        const { error } = await supabase.from("knowledge_base").select("id", { head: true, count: "exact" });
        if (error) throw new Error(error.message);
      })
    : { ok: false, error: "SUPABASE_URL ou SUPABASE_SERVICE_ROLE_KEY ausente" };

  const body = {
    vercelEnv: process.env.VERCEL_ENV ?? "local",
    tracingEnvironment: process.env.LANGFUSE_TRACING_ENVIRONMENT ?? null,
    langfuse: {
      publicKeyPresent: Boolean(publicKey),
      publicKeyFormatOk: publicKey.startsWith("pk-lf-"),
      secretKeyPresent: Boolean(secretKey),
      secretKeyFormatOk: secretKey.startsWith("sk-lf-"),
      baseUrl,
      auth: langfuseAuth,
    },
    openai: { keyPresent: Boolean(process.env.OPENAI_API_KEY), model: process.env.OPENAI_MODEL ?? null, auth: openaiAuth },
    supabase: supabaseCheck,
  };

  const allOk = langfuseAuth.ok && openaiAuth.ok;
  return Response.json(body, { status: allOk ? 200 : 503 });
}
