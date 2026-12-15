import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  checkCepCoverage,
  checkMonthlyQuotaEligibility,
} from "@/lib/cep-guard";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { action, cep, name, email, whatsappPhone } = body;

    const regions = await prisma.allowedRegion.findMany({
      where: { isActive: true },
    });
    const cepResult = checkCepCoverage(String(cep || ""), regions);

    if (action === "CHECK_CEP") {
      return NextResponse.json({ ok: true, cepResult });
    }

    if (!cepResult.allowed) {
      return NextResponse.json(
        { ok: false, error: cepResult.message, cepResult },
        { status: 403 }
      );
    }

    const cleanPhone = String(whatsappPhone || "").replace(/\D/g, "");
    const cleanEmail = String(email || "").trim().toLowerCase();
    const cleanName = String(name || "").trim();

    if (cleanName.length < 2 || cleanPhone.length < 10 || !cleanEmail.includes("@")) {
      return NextResponse.json(
        { ok: false, error: "Preencha Nome, E-mail Google e WhatsApp válido com DDD." },
        { status: 400 }
      );
    }

    let user = await prisma.user.findFirst({
      where: {
        OR: [{ whatsappPhone: cleanPhone }, { email: cleanEmail }],
      },
      include: {
        sessions: {
          orderBy: { createdAt: "desc" },
          take: 1,
        },
      },
    });

    if (!user) {
      user = await prisma.user.create({
        data: {
          name: cleanName,
          email: cleanEmail,
          whatsappPhone: cleanPhone,
          whatsappVerified: true,
        },
        include: {
          sessions: true,
        },
      });
    }

    const quota = checkMonthlyQuotaEligibility(
      user.lastQuotaUsedAt,
      user.quotaOverride
    );

    return NextResponse.json({
      ok: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        whatsappPhone: user.whatsappPhone,
      },
      cepResult,
      quota,
      lastSessionId: user.sessions[0]?.id ?? null,
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Falha na verificação." },
      { status: 500 }
    );
  }
}
