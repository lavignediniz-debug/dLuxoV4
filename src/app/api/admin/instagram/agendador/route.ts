import { NextResponse } from "next/server";
import { rodarAgendador } from "@/lib/agendador";

export const runtime = "nodejs";
export const maxDuration = 300;

/** Botão "Rodar o agendador agora" do painel (mesma lógica do Cloud Scheduler). */
export async function POST() {
  try {
    return NextResponse.json({ ok: true, ...(await rodarAgendador()) });
  } catch (err) {
    console.error("[agendador-admin]", err);
    return NextResponse.json({ ok: false, error: err instanceof Error ? err.message : "Falha no agendador." }, { status: 500 });
  }
}
