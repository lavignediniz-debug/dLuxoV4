import { abrirLeituraMidia, caminhoValido, tipoConteudo } from "@/lib/midia-storage";

export const runtime = "nodejs";

/**
 * Serve as fotos e vídeos da fila do Instagram (a Meta baixa daqui na hora de publicar).
 * Só aceita caminhos no formato instagram/AAAA-MM/<uuid>.jpg ou .mp4.
 */
export async function GET(_req: Request, ctx: { params: Promise<{ caminho: string[] }> }) {
  const { caminho } = await ctx.params;
  const alvo = caminho.join("/");
  if (!caminhoValido(alvo)) return new Response("Não encontrado", { status: 404 });
  const midia = await abrirLeituraMidia(alvo);
  if (!midia) return new Response("Não encontrado", { status: 404 });
  return new Response(midia.corpo, {
    headers: {
      "Content-Type": tipoConteudo(alvo),
      "Content-Length": String(midia.tamanho),
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Robots-Tag": "noindex",
    },
  });
}
