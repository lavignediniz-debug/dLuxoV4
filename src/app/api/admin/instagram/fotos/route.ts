import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { apagarFoto, salvarFoto } from "@/lib/midia-storage";
import { prepararFotoFeed } from "@/lib/foto-instagram";
import { gerarLegendaDeFotos } from "@/lib/ai/legenda-fotos";
import { proximoHorarioLivre, slotDoDia } from "@/lib/grade-instagram";
import { publicarPost } from "@/lib/meta-publicador";
import { publicarDaFila } from "@/lib/publicar-fila";

export const runtime = "nodejs";
export const maxDuration = 120;

const MAX_FOTOS = 6;
const MAX_BYTES_FOTO = 10 * 1024 * 1024;
const TIPOS_ACEITOS = ["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"];

function erro(mensagem: string, status = 400) {
  return NextResponse.json({ ok: false, error: mensagem }, { status });
}

async function horariosOcupados(excetoId?: string) {
  const agendados = await prisma.instagramPostPlan.findMany({
    where: { status: "SCHEDULED", scheduledFor: { not: null }, ...(excetoId ? { id: { not: excetoId } } : {}) },
    select: { scheduledFor: true },
  });
  return agendados.map((p) => p.scheduledFor as Date);
}

/** Recebe fotos (multipart) e cria um rascunho com legenda da IA. */
async function criarComFotos(req: Request) {
  const form = await req.formData();
  const arquivos = form.getAll("fotos").filter((f): f is File => f instanceof File && f.size > 0);
  const contexto = String(form.get("contexto") || "").slice(0, 500);

  if (arquivos.length === 0) return erro("Envie pelo menos 1 foto.");
  if (arquivos.length > MAX_FOTOS) return erro(`No máximo ${MAX_FOTOS} fotos por post.`);
  for (const f of arquivos) {
    if (f.size > MAX_BYTES_FOTO) return erro(`A foto "${f.name}" passa de 10 MB.`);
    if (f.type && !TIPOS_ACEITOS.includes(f.type)) return erro(`"${f.name}" não é uma foto (JPG, PNG, WEBP ou HEIC).`);
  }

  const preparadas: Buffer[] = [];
  for (const f of arquivos) {
    try {
      preparadas.push(await prepararFotoFeed(Buffer.from(await f.arrayBuffer())));
    } catch {
      return erro(`Não consegui abrir a foto "${f.name}". Tente exportar como JPG.`);
    }
  }

  const caminhos: string[] = [];
  try {
    for (const jpeg of preparadas) caminhos.push(await salvarFoto(jpeg));
  } catch (err) {
    await Promise.all(caminhos.map(apagarFoto));
    console.error("[fotos-instagram] falha ao salvar:", err);
    return erro("Não consegui guardar as fotos agora. Tente de novo.", 500);
  }

  const legenda = await gerarLegendaDeFotos(preparadas, contexto);
  const sugestao = proximoHorarioLivre(await horariosOcupados());

  const post = await prisma.instagramPostPlan.create({
    data: {
      daySlot: slotDoDia(sugestao),
      pillar: legenda.pilar,
      format: caminhos.length > 1 ? "CARROSSEL" : "FOTO",
      title: legenda.titulo,
      hook: legenda.legenda.split("\n")[0].slice(0, 200),
      caption: legenda.legenda,
      visualBriefing: contexto || "Fotos enviadas pelo Léo",
      ctaTarget: "ORCAMENTO_BIO",
      isThirdPartyTagged: false,
      architectApproved: true,
      approvedByLeo: false,
      status: "AWAITING_LEO_WHATSAPP",
      scheduledFor: sugestao,
      mediaPaths: caminhos,
    },
  });

  return NextResponse.json({ ok: true, post, origemLegenda: legenda.origem });
}

export async function POST(req: Request) {
  try {
    if ((req.headers.get("content-type") || "").includes("multipart/form-data")) {
      return await criarComFotos(req);
    }

    const body = await req.json();
    const postId = String(body.postId || "");
    const atual = postId ? await prisma.instagramPostPlan.findUnique({ where: { id: postId } }) : null;
    if (!atual) return erro("Post não encontrado.", 404);
    if (atual.status === "PUBLISHED") return erro("Este post já foi publicado.");

    if (body.action === "SALVAR_LEGENDA") {
      const legenda = String(body.legenda || "").trim();
      if (!legenda) return erro("A legenda não pode ficar vazia.");
      if (legenda.length > 2200) return erro("O Instagram aceita no máximo 2.200 caracteres.");
      const post = await prisma.instagramPostPlan.update({
        where: { id: postId },
        data: { caption: legenda, hook: legenda.split("\n")[0].slice(0, 200) },
      });
      return NextResponse.json({ ok: true, post });
    }

    if (body.action === "APROVAR_E_AGENDAR") {
      const quando = new Date(String(body.quando || ""));
      if (Number.isNaN(quando.getTime())) return erro("Data inválida.");
      if (quando.getTime() < Date.now() + 10 * 60_000) return erro("Escolha um horário pelo menos 10 minutos no futuro.");
      const post = await prisma.instagramPostPlan.update({
        where: { id: postId },
        data: {
          approvedByLeo: true,
          architectApproved: true,
          status: "SCHEDULED",
          scheduledFor: quando,
          daySlot: slotDoDia(quando),
          leoFeedbackNotes: null, // limpa a nota da simulação/erro anterior
        },
      });
      return NextResponse.json({ ok: true, post });
    }

    if (body.action === "VOLTAR_PARA_REVISAO") {
      const post = await prisma.instagramPostPlan.update({
        where: { id: postId },
        data: { approvedByLeo: false, status: "AWAITING_LEO_WHATSAPP" },
      });
      return NextResponse.json({ ok: true, post });
    }

    if (body.action === "SIMULAR_PUBLICACAO") {
      // Mostra o que seria enviado à Meta, mesmo antes da aprovação. Nunca publica.
      const simulacao = await publicarPost({ ...atual, approvedByLeo: true, architectApproved: true }, { simular: true });
      return NextResponse.json({ ok: true, simulacao });
    }

    if (body.action === "PUBLICAR_AGORA") {
      const resultado = await publicarDaFila(postId);
      if (resultado.modo === "SIMULACAO") {
        return erro("A publicação real ainda está desligada. Use \"Simular publicação\" para ver o que seria enviado.");
      }
      const post = await prisma.instagramPostPlan.findUnique({ where: { id: postId } });
      return NextResponse.json({ ok: resultado.instagram.ok, resultado, post });
    }

    if (body.action === "EXCLUIR") {
      await prisma.instagramPostPlan.delete({ where: { id: postId } });
      await Promise.all(atual.mediaPaths.map(apagarFoto));
      return NextResponse.json({ ok: true });
    }

    return erro("Ação desconhecida.");
  } catch (err) {
    console.error("[fotos-instagram]", err);
    return erro(err instanceof Error ? err.message : "Erro na fila de fotos.", 500);
  }
}
