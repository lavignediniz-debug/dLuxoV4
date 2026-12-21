import { NextResponse } from "next/server";
import { gravarVideoLocal, MAX_BYTES_VIDEO } from "@/lib/midia-storage";

export const runtime = "nodejs";

/** Só em desenvolvimento local (MIDIA_LOCAL_DIR): faz o papel do bucket no envio de vídeo. */
export async function PUT(req: Request) {
  if (!process.env.MIDIA_LOCAL_DIR) return NextResponse.json({ ok: false }, { status: 404 });
  const caminho = new URL(req.url).searchParams.get("caminho") || "";
  const conteudo = Buffer.from(await req.arrayBuffer());
  if (conteudo.length > MAX_BYTES_VIDEO) return NextResponse.json({ ok: false }, { status: 413 });
  await gravarVideoLocal(caminho, conteudo);
  return NextResponse.json({ ok: true });
}
