import { NextResponse } from "next/server";
import { OAuth2Client } from "google-auth-library";
import { rodarAgendador } from "@/lib/agendador";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300;

const verificador = new OAuth2Client();

/**
 * Chamado pelo Cloud Scheduler a cada 5 minutos.
 * Sem senha guardada: o Scheduler assina a chamada com a conta de serviço
 * CRON_SA_EMAIL (token OIDC do Google), e aqui conferimos a assinatura.
 */
async function autorizado(req: Request) {
  const esperado = process.env.CRON_SA_EMAIL?.trim();
  const token = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  if (!esperado || !token) return false;
  const base = (process.env.SITE_URL?.trim() || "https://dluxoplanejados.com.br").replace(/\/$/, "");
  try {
    const ticket = await verificador.verifyIdToken({ idToken: token, audience: `${base}/api/cron/publicar` });
    const dados = ticket.getPayload();
    return Boolean(dados?.email_verified && dados.email === esperado);
  } catch {
    return false;
  }
}

export async function POST(req: Request) {
  if (!(await autorizado(req))) {
    return NextResponse.json({ ok: false, error: "Não autorizado." }, { status: 401 });
  }
  const resultado = await rodarAgendador();
  console.log("[agendador]", JSON.stringify({ modo: resultado.modo, devidos: resultado.devidos, itens: resultado.itens.map((i) => [i.id, i.resultado]) }));
  return NextResponse.json({ ok: true, ...resultado });
}
