import { prisma } from "@/lib/prisma";
import { publicacaoAoVivoLigada, publicarPost } from "@/lib/meta-publicador";
import { publicarDaFila } from "@/lib/publicar-fila";

/**
 * Agendador da grade: procura posts aprovados cuja hora já chegou e publica.
 * Com a publicação real desligada, só SIMULA: grava no post uma nota dizendo
 * o que teria sido feito, e não muda o status (o post segue na fila).
 */

const MAX_POR_RODADA = 3; // cada post pode levar até ~1,5 min (Reels); o resto fica para a próxima rodada

export const MARCADOR_SIMULADO = "[SIMULADO ";

export function notaSimulacao(quando: Date, passos: number) {
  const hora = quando.toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "America/Bahia",
  });
  return `${MARCADOR_SIMULADO}${quando.toISOString()}] Às ${hora} o agendador teria publicado no Instagram e no Facebook (${passos} passos). Nada foi enviado: a publicação real está desligada.`;
}

export function jaSimulado(nota: string | null, quando: Date) {
  return Boolean(nota?.startsWith(`${MARCADOR_SIMULADO}${quando.toISOString()}]`));
}

export interface ItemAgendador {
  id: string;
  titulo: string;
  quando: string;
  resultado: "SIMULADO" | "PUBLICADO" | "FALHOU";
  detalhe: string;
}

export async function rodarAgendador(agora = new Date()) {
  const aoVivo = publicacaoAoVivoLigada();
  const devidos = await prisma.instagramPostPlan.findMany({
    where: {
      status: "SCHEDULED",
      approvedByLeo: true,
      scheduledFor: { lte: agora },
    },
    orderBy: { scheduledFor: "asc" },
    take: 20,
  });

  const pendentes = devidos.filter(
    (p) => p.mediaPaths.length > 0 && (aoVivo || !jaSimulado(p.leoFeedbackNotes, p.scheduledFor as Date))
  );

  const itens: ItemAgendador[] = [];
  for (const post of pendentes.slice(0, MAX_POR_RODADA)) {
    const quando = post.scheduledFor as Date;
    const base = { id: post.id, titulo: post.title, quando: quando.toISOString() };
    try {
      if (aoVivo) {
        const r = await publicarDaFila(post.id);
        itens.push({
          ...base,
          resultado: r.instagram.ok ? "PUBLICADO" : "FALHOU",
          detalhe: r.instagram.ok
            ? r.facebook.ok
              ? "Publicado no Instagram e no Facebook."
              : `Publicado no Instagram. Facebook falhou: ${r.facebook.erro}`
            : `Instagram falhou: ${r.instagram.erro}`,
        });
      } else {
        const sim = await publicarPost(post, { simular: true });
        const nota = notaSimulacao(quando, sim.passos.length);
        await prisma.instagramPostPlan.update({ where: { id: post.id }, data: { leoFeedbackNotes: nota } });
        itens.push({ ...base, resultado: "SIMULADO", detalhe: nota });
      }
    } catch (err) {
      itens.push({ ...base, resultado: "FALHOU", detalhe: err instanceof Error ? err.message : String(err) });
    }
  }

  return {
    modo: aoVivo ? ("AO_VIVO" as const) : ("SIMULACAO" as const),
    rodouEm: agora.toISOString(),
    devidos: pendentes.length,
    itens,
  };
}
