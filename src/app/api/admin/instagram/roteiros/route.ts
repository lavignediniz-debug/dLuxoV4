import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  gerarRoteiroReel,
  lerRoteiroSalvo,
  MARCADOR_ROTEIRO,
  salvarRoteiro,
  type EstiloRoteiro,
} from "@/lib/ai/roteiro-reels";

export const runtime = "nodejs";
export const maxDuration = 60;

const ESTILOS: EstiloRoteiro[] = ["AVATAR_VANESSA", "OBRA_SEM_PESSOA", "BASTIDORES"];

function erro(mensagem: string, status = 400) {
  return NextResponse.json({ ok: false, error: mensagem }, { status });
}

/** Roteiros de Reels: ficam na mesma tabela da grade, como rascunho REEL sem mídia. */
export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));

    if (body.action === "GERAR") {
      const estilo = ESTILOS.includes(body.estilo) ? (body.estilo as EstiloRoteiro) : "AVATAR_VANESSA";
      const tema = String(body.tema || "").slice(0, 400);

      const anteriores = await prisma.instagramPostPlan.findMany({
        where: { format: "REEL", visualBriefing: { startsWith: MARCADOR_ROTEIRO } },
        orderBy: { createdAt: "desc" },
        take: 20,
        select: { title: true, hook: true },
      });

      const roteiro = await gerarRoteiroReel({
        tema,
        estilo,
        historico: anteriores.map((a) => ({ titulo: a.title, gancho: a.hook })),
      });
      const { origem, ...semOrigem } = roteiro;

      const post = await prisma.instagramPostPlan.create({
        data: {
          pillar: roteiro.pilar,
          format: "REEL",
          title: roteiro.titulo.slice(0, 120),
          hook: roteiro.gancho.slice(0, 200),
          caption: roteiro.legenda,
          visualBriefing: salvarRoteiro(semOrigem),
          ctaTarget: "ORCAMENTO_BIO",
          isThirdPartyTagged: false,
          architectApproved: true,
          approvedByLeo: false,
          status: "DRAFT",
        },
      });
      return NextResponse.json({ ok: true, id: post.id, roteiro: semOrigem, origem });
    }

    const postId = String(body.postId || "");
    const atual = postId ? await prisma.instagramPostPlan.findUnique({ where: { id: postId } }) : null;
    if (!atual || !lerRoteiroSalvo(atual.visualBriefing)) return erro("Roteiro não encontrado.", 404);

    if (body.action === "EXCLUIR") {
      if (atual.mediaPaths.length > 0 || atual.status === "PUBLISHED") {
        return erro("Este roteiro já tem vídeo na fila. Exclua pela fila de posts.");
      }
      await prisma.instagramPostPlan.delete({ where: { id: postId } });
      return NextResponse.json({ ok: true });
    }

    return erro("Ação desconhecida.");
  } catch (err) {
    console.error("[roteiros-reels]", err);
    return erro(err instanceof Error ? err.message : "Erro no roteirista.", 500);
  }
}
