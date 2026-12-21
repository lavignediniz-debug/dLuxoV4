import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  abrirEnvioVideo,
  apagarFoto,
  caminhoValido,
  MAX_BYTES_VIDEO,
  novoCaminhoVideo,
  tamanhoMidia,
} from "@/lib/midia-storage";
import { lerRoteiroSalvo } from "@/lib/ai/roteiro-reels";
import { gerarLegendaDeFotos } from "@/lib/ai/legenda-fotos";
import { proximoHorarioLivre, slotDoDia } from "@/lib/grade-instagram";

export const runtime = "nodejs";
export const maxDuration = 60;

function erro(mensagem: string, status = 400) {
  return NextResponse.json({ ok: false, error: mensagem }, { status });
}

async function horariosOcupados() {
  const agendados = await prisma.instagramPostPlan.findMany({
    where: { status: "SCHEDULED", scheduledFor: { not: null } },
    select: { scheduledFor: true },
  });
  return agendados.map((p) => p.scheduledFor as Date);
}

/**
 * Vídeos (Reels) em 2 etapas, porque um MP4 é grande demais para passar pelo site:
 * 1) INICIAR: o site abre um envio direto para o bucket e devolve a URL;
 *    o navegador manda o arquivo para essa URL.
 * 2) CONCLUIR: o site confere o arquivo e cria (ou completa) o post REEL na fila.
 */
export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));

    if (body.action === "INICIAR") {
      const tamanho = Number(body.tamanho || 0);
      const tipo = String(body.tipo || "");
      if (tipo && tipo !== "video/mp4") return erro("Envie o vídeo em MP4 (é o formato que o Flow exporta).");
      if (!tamanho || tamanho > MAX_BYTES_VIDEO) return erro("O vídeo precisa ter até 300 MB.");
      const origem = req.headers.get("origin") || new URL(req.url).origin;
      const caminho = novoCaminhoVideo();
      const uploadUrl = await abrirEnvioVideo(caminho, origem);
      return NextResponse.json({ ok: true, caminho, uploadUrl });
    }

    if (body.action === "CONCLUIR") {
      const caminho = String(body.caminho || "");
      if (!caminhoValido(caminho) || !caminho.endsWith(".mp4")) return erro("Vídeo inválido.");
      const tamanho = await tamanhoMidia(caminho);
      if (!tamanho) return erro("O vídeo não chegou. Tente enviar de novo.");
      if (tamanho > MAX_BYTES_VIDEO) {
        await apagarFoto(caminho);
        return erro("O vídeo passa de 300 MB.");
      }

      const sugestao = proximoHorarioLivre(await horariosOcupados());
      const roteiroId = String(body.roteiroId || "");

      if (roteiroId) {
        const roteiroPost = await prisma.instagramPostPlan.findUnique({ where: { id: roteiroId } });
        if (!roteiroPost || !lerRoteiroSalvo(roteiroPost.visualBriefing)) {
          await apagarFoto(caminho);
          return erro("Roteiro não encontrado.", 404);
        }
        if (roteiroPost.status === "PUBLISHED") return erro("Este Reel já foi publicado.");
        await Promise.all(roteiroPost.mediaPaths.map(apagarFoto)); // troca o vídeo anterior, se houver
        const post = await prisma.instagramPostPlan.update({
          where: { id: roteiroId },
          data: {
            mediaPaths: [caminho],
            status: "AWAITING_LEO_WHATSAPP",
            approvedByLeo: false,
            scheduledFor: roteiroPost.scheduledFor ?? sugestao,
            daySlot: slotDoDia(roteiroPost.scheduledFor ?? sugestao),
          },
        });
        return NextResponse.json({ ok: true, post });
      }

      const contexto = String(body.contexto || "").slice(0, 500);
      const legenda = await gerarLegendaDeFotos([], contexto ? `Reel em vídeo: ${contexto}` : "Reel em vídeo de um projeto da dLuxo");
      const post = await prisma.instagramPostPlan.create({
        data: {
          daySlot: slotDoDia(sugestao),
          pillar: legenda.pilar,
          format: "REEL",
          title: (contexto || legenda.titulo).slice(0, 120),
          hook: legenda.legenda.split("\n")[0].slice(0, 200),
          caption: legenda.legenda,
          visualBriefing: contexto || "Vídeo enviado pelo Léo",
          ctaTarget: "ORCAMENTO_BIO",
          isThirdPartyTagged: false,
          architectApproved: true,
          approvedByLeo: false,
          status: "AWAITING_LEO_WHATSAPP",
          scheduledFor: sugestao,
          mediaPaths: [caminho],
        },
      });
      return NextResponse.json({ ok: true, post, origemLegenda: legenda.origem });
    }

    return erro("Ação desconhecida.");
  } catch (err) {
    console.error("[videos-instagram]", err);
    return erro(err instanceof Error ? err.message : "Erro no envio do vídeo.", 500);
  }
}
