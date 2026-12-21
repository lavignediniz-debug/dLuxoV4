import { lerFoto } from "@/lib/midia-storage";

export const runtime = "nodejs";

/**
 * Serve as fotos da fila do Instagram (o Instagram baixa daqui na hora de publicar).
 * Só aceita caminhos no formato instagram/AAAA-MM/<uuid>.jpg.
 */
export async function GET(_req: Request, ctx: { params: Promise<{ caminho: string[] }> }) {
  const { caminho } = await ctx.params;
  const foto = await lerFoto(caminho.join("/"));
  if (!foto) return new Response("Não encontrado", { status: 404 });
  return new Response(new Uint8Array(foto), {
    headers: {
      "Content-Type": "image/jpeg",
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Robots-Tag": "noindex",
    },
  });
}
