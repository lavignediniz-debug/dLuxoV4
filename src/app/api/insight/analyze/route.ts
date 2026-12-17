import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import {
  checkCepCoverage,
  checkMonthlyQuotaEligibility,
} from "@/lib/cep-guard";
import { inspectUploadedBuffer } from "@/lib/upload-guard";
import { runDluxoInsightRoomAgent } from "@/lib/ai/dluxo-insight-agent";

interface IncomingFile {
  fileName: string;
  mimeType: string;
  base64Data: string;
}

interface IncomingRoom {
  roomName: string;
  roomType: string;
  userAnchorMeters?: number;
  files: IncomingFile[];
}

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
      rooms: IncomingRoom[];
    };

    if (!Array.isArray(rooms) || rooms.length === 0 || rooms.length > 4) {
      return NextResponse.json(
        { ok: false, error: "Envie entre 1 e 4 ambientes por diagnóstico." },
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

    // Validação determinística no servidor de peso e quantidade de páginas de cada arquivo
    let totalPdfPagesAcrossRooms = 0;
    for (const r of rooms) {
      for (const f of r.files || []) {
        const rawBytes = Uint8Array.from(Buffer.from(f.base64Data, "base64"));
        const check = await inspectUploadedBuffer(
          rawBytes,
          f.mimeType,
          f.fileName,
          {
            maxFileSizeMb: config.maxFileSizeMb,
            maxPdfPagesPerRoom: config.maxPdfPagesPerRoom,
            maxTotalPdfPages: config.maxTotalPdfPages,
          }
        );
        if (!check.allowed) {
          return NextResponse.json(
            { ok: false, error: check.reason },
            { status: 400 }
          );
        }
        if (check.pageCount) {
          totalPdfPagesAcrossRooms += check.pageCount;
        }
      }
    }

    if (totalPdfPagesAcrossRooms > config.maxTotalPdfPages) {
      return NextResponse.json(
        {
          ok: false,
          error: `O total de páginas de PDF (${totalPdfPagesAcrossRooms}) excede o limite máximo de ${config.maxTotalPdfPages} páginas por análise.`,
        },
        { status: 400 }
      );
    }

    const suppliers = await prisma.supplierCatalogItem.findMany({
      where: { isActive: true },
    });
    const competitors = await prisma.competitorProfile.findMany({
      where: { isActive: true },
    });

    const analyzedRooms: Array<{
      roomOrder: number;
      roomType: string;
      roomName: string;
      uploadedFilesJson: Prisma.InputJsonValue;
      userAnchorMeters: number | null;
      scaleConfidence: number;
      equivalentAreaM2: number;
      complexityFactor: number;
      interactiveReportJson: Prisma.InputJsonValue;
      backstageCalcmeItemsJson: Prisma.InputJsonValue;
    }> = [];
    for (let idx = 0; idx < rooms.length; idx++) {
      const room = rooms[idx];
      const report = await runDluxoInsightRoomAgent({
        roomName: room.roomName || `Ambiente ${idx + 1}`,
        roomType: room.roomType || "COZINHA_GOURMET",
        constructionStage: constructionStage || "PRE_PINTURA",
        clientNotes,
        userAnchorMeters: room.userAnchorMeters,
        files: room.files || [],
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
      });

      if (report.needsScaleAnchor) {
        return NextResponse.json({
          ok: false,
          needsScaleAnchor: true,
          roomIndex: idx,
          anchorPromptQuestion: report.anchorPromptQuestion,
        });
      }

      analyzedRooms.push({
        roomOrder: idx + 1,
        roomType: room.roomType,
        roomName: room.roomName,
        uploadedFilesJson: (room.files || []).map((f) => ({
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
      });
    }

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
