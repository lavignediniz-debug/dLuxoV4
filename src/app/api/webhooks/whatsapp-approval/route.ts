import { NextResponse } from "next/server";
import { processLeoWhatsappFeedback } from "@/lib/ai/whatsapp-approval-orchestrator";
import { safeEqual } from "@/lib/admin-auth";

/**
 * Webhook chamado pelo provedor de WhatsApp quando o Léo responde a uma pauta.
 * Exige o cabeçalho `x-webhook-secret` igual a WHATSAPP_WEBHOOK_SECRET.
 * Sem o segredo configurado, o webhook fica desligado.
 */
export async function POST(req: Request) {
  const expected = process.env.WHATSAPP_WEBHOOK_SECRET?.trim();
  if (!expected) {
    return NextResponse.json(
      { ok: false, error: "Webhook desativado: WHATSAPP_WEBHOOK_SECRET não configurado." },
      { status: 503 }
    );
  }
  const received = req.headers.get("x-webhook-secret")?.trim() || "";
  if (!safeEqual(received, expected)) {
    return NextResponse.json({ ok: false, error: "Não autorizado." }, { status: 401 });
  }

  try {
    const { postId, leoMessage } = await req.json();
    const result = await processLeoWhatsappFeedback(
      String(postId),
      String(leoMessage || "")
    );
    return NextResponse.json({ ok: true, result });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Erro no webhook WhatsApp." },
      { status: 400 }
    );
  }
}
