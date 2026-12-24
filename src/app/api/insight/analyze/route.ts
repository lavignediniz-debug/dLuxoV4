import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import {
  checkCepCoverage,
  checkMonthlyQuotaEligibility,
} from "@/lib/cep-guard";
import { emParalelo, separarEnvio, type AmbienteEnviado } from "@/lib/orcamento-envio";
import { runDluxoInsightRoomAgent } from "@/lib/ai/dluxo-insight-agent";

// Ambientes lidos pela IA ao mesmo tempo: mais rápido sem estourar a memória.
const LEITURAS_SIMULTANEAS = 4;

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      userId,
      obraCep,
      obraNeighborhood,
      constructionStage,
      architectName,
      clientNotes,
      leadSourceChannel,
      referringArchitect,
      whatsappHumanEvalOptIn,
      rooms,
      aceitarEstimativa,
    } = body as {
      userId: string;
      obraCep: string;
      obraNeighborhood?: string;
      constructionStage: string;
      architectName?: string;
      clientNotes?: string;
      leadSourceChannel?: string;
      referringArchitect?: string;
      whatsappHumanEvalOptIn?: boolean;
      rooms: AmbienteEnviado[];
      aceitarEstimativa?: boolean;
    };

    if (!Array.isArray(rooms) || rooms.length === 0) {
      return NextResponse.json(
        { ok: false, error: "Envie pelo menos um ambiente." },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      return NextResponse.json(
        { ok: false, error: "Sessão de cliente não encontrada." },
        { status: 404 }
      );
    }

    const quota = checkMonthlyQuotaEligibility(
      user.lastQuotaUsedAt,
      user.quotaOverride
    );
    if (!quota.allowed) {
      return NextResponse.json(
        {
          ok: false,
          error: `Limite de 1 diagnóstico mensal utilizado. Próxima liberação em ${quota.nextAvailableDate}.`,
        },
        { status: 429 }
      );
    }

    const regions = await prisma.allowedRegion.findMany({
      where: { isActive: true },
    });
    const cepCheck = checkCepCoverage(obraCep, regions);
    if (!cepCheck.allowed) {
      return NextResponse.json(
        { ok: false, error: cepCheck.message },
        { status: 403 }
      );
    }

    const config = await prisma.pricingConfig.findFirst({
      where: { isActive: true },
    });
    if (!config) {
      throw new Error("Configuração base de preços não encontrada.");
    }

    const { aceitos, avisos } = await separarEnvio(rooms, {
      maxFileSizeMb: config.maxFileSizeMb,
      maxPdfPagesPerRoom: config.maxPdfPagesPerRoom,
      maxTotalPdfPages: config.maxTotalPdfPages,
    });
    if (aceitos.length === 0) {
      return NextResponse.json(
        { ok: false, error: `Não conseguimos usar nenhum arquivo. ${avisos.join(" ")}` },
        { status: 400 }
      );
    }

    const suppliers = await prisma.supplierCatalogItem.findMany({
      where: { isActive: true },
    });
    const competitors = await prisma.competitorProfile.findMany({
      where: { isActive: true },
    });

    const reports = await emParalelo(aceitos, LEITURAS_SIMULTANEAS, (room) =>
      runDluxoInsightRoomAgent({
        roomName: room.roomName || `Ambiente ${room.indice + 1}`,
        roomType: room.roomType || "COZINHA_GOURMET",
        constructionStage: constructionStage || "PRE_PINTURA",
        clientNotes,
        userAnchorMeters: room.userAnchorMeters,
        files: room.files,
        suppliers,
        competitors,
        pricingParams: {
          m2MarcenariaSimples: config.m2MarcenariaSimples,
          m2MarcenariaMedia: config.m2MarcenariaMedia,
          m2DluxoAltoPadrao: config.m2DluxoAltoPadrao,
          m2LojaModuladoPadrao: config.m2LojaModuladoPadrao,
          m2LojaModuladoAltoPadrao: config.m2LojaModuladoAltoPadrao,
          bandSpreadPct: config.bandSpreadPct,
          usefulSheetAreaM2: config.usefulSheetAreaM2,
          regionalMultiplier: cepCheck.regionalMultiplier,
        },
      })
    );

    // Pergunta as medidas que faltam de uma vez só. Quem não souber segue com
    // uma estimativa mais aberta, sinalizada no resultado.
    if (!aceitarEstimativa) {
      const anchors = reports.flatMap((report, i) =>
        report.needsScaleAnchor
          ? [{ roomIndex: aceitos[i].indice, question: report.anchorPromptQuestion }]
          : []
      );
      if (anchors.length > 0) {
        return NextResponse.json({ ok: false, needsScaleAnchor: true, anchors });
      }
    }

    const analyzedRooms = aceitos.map((room, i) => {
      const report = reports[i];
      return {
        roomOrder: i + 1,
        roomType: room.roomType || "COZINHA_GOURMET",
        roomName: room.roomName || `Ambiente ${room.indice + 1}`,
        uploadedFilesJson: room.files.map((f) => ({
          fileName: f.fileName,
          mimeType: f.mimeType,
        })),
        userAnchorMeters: room.userAnchorMeters ?? null,
        scaleConfidence: report.scaleConfidence,
        equivalentAreaM2: report.engineering.equivalentAreaM2,
        complexityFactor: report.engineering.complexityFactor,
        interactiveReportJson: report as unknown as Prisma.InputJsonValue,
        backstageCalcmeItemsJson: report.engineering
          .backstageCalcmeItems as unknown as Prisma.InputJsonValue,
      };
    });

    // Persistência transacional real no banco antes de retornar confirmação
    const session = await prisma.$transaction(async (tx) => {
      const created = await tx.diagnosticSession.create({
        data: {
          userId: user.id,
          obraCep: cepCheck.normalizedCep,
          obraCity: cepCheck.city || "Salvador",
          obraNeighborhood: obraNeighborhood || "Caminho das Árvores / Salvador",
          constructionStage: constructionStage || "PRE_PINTURA",
          architectName: architectName || null,
          clientNotes: clientNotes || null,
          leadSourceChannel: leadSourceChannel || "DIRETO_SITE",
          referringArchitect: referringArchitect || architectName || null,
          whatsappHumanEvalOptIn: Boolean(whatsappHumanEvalOptIn),
          status: "COMPLETED",
          rooms: {
            create: analyzedRooms,
          },
        },
      });

      await tx.user.update({
        where: { id: user.id },
        data: {
          lastQuotaUsedAt: new Date(),
          quotaOverride: false,
        },
      });

      return created;
    });

    return NextResponse.json({
      ok: true,
      sessionId: session.id,
      avisos,
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Erro ao processar diagnóstico.",
      },
      { status: 500 }
    );
  }
}
