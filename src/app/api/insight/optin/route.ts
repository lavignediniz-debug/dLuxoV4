import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const { sessionId, optIn } = await req.json();
    const updated = await prisma.diagnosticSession.update({
      where: { id: String(sessionId) },
      data: { whatsappHumanEvalOptIn: Boolean(optIn) },
    });
    return NextResponse.json({
      ok: true,
      whatsappHumanEvalOptIn: updated.whatsappHumanEvalOptIn,
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Erro ao atualizar preferência." },
      { status: 400 }
    );
  }
}
