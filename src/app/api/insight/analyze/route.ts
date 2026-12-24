import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import {
  checkCepCoverage,
  checkMonthlyQuotaEligibility,
} from "@/lib/cep-guard";
import {
  COOKIE_PEDIDO,
  COOKIE_RESULTADO,
  VALIDADE_RESULTADO,
  assinar,
  chaveInternet,
  conferir,
  lerCookie,
  opcoesCookie,
} from "@/lib/orcamento-acesso";
import { separarArquivos, type ArquivoEnviado } from "@/lib/orcamento-envio";
import { AMBIENTES, lerModelo } from "@/lib/orcamento-modelo";
import { RECUSAS } from "@/lib/orcamento-planta";
import { confirmacaoLigada } from "@/lib/orcamento-whatsapp";
import { reservarUso, type Teto } from "@/lib/orcamento-uso";
import { LeituraIndisponivel, runDluxoInsightRoomAgent } from "@/lib/ai/dluxo-insight-agent";

const SEM_LEITURA: Partial<Record<Teto, string>> = {
  LEITURA_PESSOA: "Você já enviou 3 plantas nos últimos 30 dias. Mande o projeto pelo WhatsApp que a gente continua com você.",
  LEITURA_INTERNET: "Muitas plantas enviadas desta internet hoje. Tente amanhã ou mande o projeto pelo WhatsApp.",
  LEITURA_SITE: "Os orçamentos grátis deste mês acabaram. Mande o projeto pelo WhatsApp que a gente continua com você.",
};

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      obraCep,
      obraNeighborhood,
      constructionStage,
      architectName,
      clientNotes,
      leadSourceChannel,
      referringArchitect,
      whatsappHumanEvalOptIn,
      projeto,
      files,
    } = body as {
      obraCep: string;
      obraNeighborhood?: string;
      constructionStage: string;
      architectName?: string;
      clientNotes?: string;
      leadSourceChannel?: string;
      referringArchitect?: string;
      whatsappHumanEvalOptIn?: boolean;
      projeto?: Record<string, unknown>;
      files?: ArquivoEnviado[];
    };

    const preenchimento = lerModelo(projeto ?? {});
    if (!preenchimento.ok) {
      return NextResponse.json({ ok: false, error: preenchimento.erro }, { status: 400 });
    }
    const { modelo } = preenchimento;

    const userId = conferir("pedido", lerCookie(req, COOKIE_PEDIDO));
    const user = userId ? await prisma.user.findUnique({ where: { id: userId } }) : null;
    if (!user) {
      return NextResponse.json(
        { ok: false, error: "Seu acesso venceu. Volte ao passo 1 e informe seus dados de novo." },
        { status: 401 }
      );
    }

    if (confirmacaoLigada() && !user.whatsappVerified) {
      return NextResponse.json(
        { ok: false, error: "Confirme seu WhatsApp antes de enviar a planta. Atualize a página para ver o código." },
        { status: 403 }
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

    const { aceitos, avisos } = await separarArquivos(Array.isArray(files) ? files : [], {
      maxFileSizeMb: config.maxFileSizeMb,
      maxPdfPagesPerRoom: config.maxPdfPagesPerRoom,
      maxTotalPdfPages: config.maxTotalPdfPages,
    });
    if (aceitos.length === 0) {
      return NextResponse.json(
        { ok: false, error: ["Envie a planta cotada com o detalhamento da marcenaria.", ...avisos].join(" ") },
        { status: 400 }
      );
    }

    const suppliers = await prisma.supplierCatalogItem.findMany({
      where: { isActive: true },
    });

    const leitura = await reservarUso({
      LEITURA_PESSOA: user.id,
      LEITURA_INTERNET: chaveInternet(req),
      LEITURA_SITE: "site",
    });
    if (!leitura.ok) {
      return NextResponse.json({ ok: false, error: SEM_LEITURA[leitura.teto] }, { status: 429 });
    }

    const roomName = AMBIENTES[modelo.tipo].nome;
    const analise = await runDluxoInsightRoomAgent({
      roomName,
      roomType: modelo.tipo,
      constructionStage: constructionStage || "PRE_PINTURA",
      clientNotes: clientNotes?.slice(0, 500),
      modelo,
      files: aceitos,
      suppliers,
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
    }).catch(async (err) => {
      if (!(err instanceof LeituraIndisponivel)) throw err;
      if (!err.gastou) await leitura.devolver();
      return null;
    });
    if (!analise) {
      return NextResponse.json(
        { ok: false, error: "Não conseguimos ler a planta agora. Tente de novo em alguns minutos." },
        { status: 503 }
      );
    }
    // Planta recusada não gasta o orçamento do mês.
    if (!analise.ok) {
      return NextResponse.json(
        { ok: false, recusada: true, error: RECUSAS[analise.motivo] },
        { status: 422 }
      );
    }
    const { report } = analise;

    const analyzedRoom = {
      roomOrder: 1,
      roomType: modelo.tipo,
      roomName,
      uploadedFilesJson: aceitos.map((f) => ({ fileName: f.fileName, mimeType: f.mimeType })),
      equivalentAreaM2: report.engineering.equivalentAreaM2,
      complexityFactor: report.engineering.complexityFactor,
      interactiveReportJson: report as unknown as Prisma.InputJsonValue,
      backstageCalcmeItemsJson: report.engineering
        .backstageCalcmeItems as unknown as Prisma.InputJsonValue,
    };

    // Persistência transacional real no banco antes de retornar confirmação
    const session = await prisma.$transaction(async (tx) => {
      const created = await tx.diagnosticSession.create({
        data: {
          userId: user.id,
          obraCep: cepCheck.normalizedCep,
          obraCity: cepCheck.city || "Salvador",
          obraNeighborhood: obraNeighborhood || null,
          constructionStage: constructionStage || "PRE_PINTURA",
          architectName: architectName || null,
          clientNotes: clientNotes || null,
          leadSourceChannel: leadSourceChannel || "DIRETO_SITE",
          referringArchitect: referringArchitect || architectName || null,
          whatsappHumanEvalOptIn: Boolean(whatsappHumanEvalOptIn),
          status: "COMPLETED",
          rooms: {
            create: [analyzedRoom],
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

    const resposta = NextResponse.json({ ok: true, sessionId: session.id, avisos });
    resposta.cookies.set(
      COOKIE_RESULTADO,
      assinar("resultado", session.id, VALIDADE_RESULTADO),
      opcoesCookie(VALIDADE_RESULTADO)
    );
    return resposta;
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
