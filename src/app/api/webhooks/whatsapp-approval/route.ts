import { NextResponse } from "next/server";
import { processLeoWhatsappFeedback } from "@/lib/ai/whatsapp-approval-orchestrator";

export async function POST(req: Request) {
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
