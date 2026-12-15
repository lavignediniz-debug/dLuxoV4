import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { action } = body;

    if (action === "UPDATE_PRICING") {
      const current = await prisma.pricingConfig.findFirst({
        where: { isActive: true },
      });
      if (!current) throw new Error("Configuração não encontrada.");

      const updated = await prisma.pricingConfig.update({
        where: { id: current.id },
        data: {
          m2MarcenariaSimples: Number(body.m2MarcenariaSimples),
          m2MarcenariaMedia: Number(body.m2MarcenariaMedia),
          m2DluxoAltoPadrao: Number(body.m2DluxoAltoPadrao),
          m2LojaModuladoPadrao: Number(body.m2LojaModuladoPadrao),
          m2LojaModuladoAltoPadrao: Number(body.m2LojaModuladoAltoPadrao),
          maxFileSizeMb: Number(body.maxFileSizeMb),
          maxPdfPagesPerRoom: Number(body.maxPdfPagesPerRoom),
          whatsappOfficialNumber: String(body.whatsappOfficialNumber),
          instagramHandle: String(body.instagramHandle),
        },
      });
      return NextResponse.json({ ok: true, updated });
    }

    if (action === "ADD_SUPPLIER") {
      const created = await prisma.supplierCatalogItem.create({
        data: {
          category: String(body.category),
          brand: String(body.brand),
          modelName: String(body.modelName),
          tier: String(body.tier),
          technicalSummary: String(body.technicalSummary),
          applicationHint: String(body.applicationHint),
          isActive: true,
        },
      });
      return NextResponse.json({ ok: true, created });
    }

    if (action === "ADD_COMPETITOR") {
      const created = await prisma.competitorProfile.create({
        data: {
          name: String(body.name),
          marketCategory: String(body.marketCategory),
          neighborhood: String(body.neighborhood || "Salvador"),
          strengths: String(body.strengths),
          limitationsVsDluxo: String(body.limitationsVsDluxo),
          typicalPriceDeltaPct: Number(body.typicalPriceDeltaPct),
          isActive: true,
        },
      });
      return NextResponse.json({ ok: true, created });
    }

    if (action === "UNLOCK_USER_QUOTA") {
      const updated = await prisma.user.update({
        where: { id: String(body.userId) },
        data: { quotaOverride: true },
      });
      return NextResponse.json({ ok: true, updated });
    }

    return NextResponse.json({ ok: false, error: "Ação inválida." }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Erro interno." },
      { status: 500 }
    );
  }
}
