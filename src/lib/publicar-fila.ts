import { prisma } from "@/lib/prisma";
import { publicacaoAoVivoLigada, publicarPost, type ResultadoPublicacao } from "@/lib/meta-publicador";

/**
 * Publica um post aprovado da fila (Instagram + Facebook) e grava o resultado.
 * Usado pelo botão "Publicar agora" e, depois, pelo agendador.
 * Com a publicação real desligada, não muda nada no banco e só devolve a simulação.
 */
export async function publicarDaFila(postId: string): Promise<ResultadoPublicacao> {
  const post = await prisma.instagramPostPlan.findUnique({ where: { id: postId } });
  if (!post) throw new Error("Post não encontrado.");
  if (post.status === "PUBLISHED") throw new Error("Este post já foi publicado.");
  if (post.status !== "SCHEDULED" || !post.approvedByLeo) {
    throw new Error("Só posts aprovados e agendados podem ser publicados.");
  }

  const resultado = await publicarPost(post);
  if (resultado.modo !== "AO_VIVO") return resultado;

  if (resultado.instagram.ok) {
    const ids = [`ig:${resultado.instagram.id}`];
    if (resultado.facebook.ok) ids.push(`fb:${resultado.facebook.id}`);
    const avisoFb = resultado.facebook.ok ? null : `Facebook falhou: ${resultado.facebook.erro}`;
    await prisma.instagramPostPlan.update({
      where: { id: postId },
      data: {
        status: "PUBLISHED",
        publishedAt: new Date(),
        metaMediaId: ids.join(";"),
        ...(avisoFb ? { leoFeedbackNotes: avisoFb.slice(0, 500) } : {}),
      },
    });
  } else {
    await prisma.instagramPostPlan.update({
      where: { id: postId },
      data: { leoFeedbackNotes: `Instagram falhou: ${resultado.instagram.erro}`.slice(0, 500) },
    });
  }
  return resultado;
}

export { publicacaoAoVivoLigada };
