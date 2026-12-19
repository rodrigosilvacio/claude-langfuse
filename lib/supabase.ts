/**
 * Supabase é OPCIONAL. Sem as variáveis, o app usa a base de conhecimento local
 * e não persiste histórico. Com elas, guarda mensagens/feedback e busca contexto no Postgres.
 *
 * Usa a service role key: este módulo roda APENAS no servidor (rotas de API).
 */
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | null | undefined;

export function getSupabase(): SupabaseClient | null {
  if (client !== undefined) return client;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  client = url && key ? createClient(url, key, { auth: { persistSession: false } }) : null;
  return client;
}
