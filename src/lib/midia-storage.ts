import { randomUUID } from "node:crypto";
import { createReadStream } from "node:fs";
import { mkdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import { Readable } from "node:stream";
import path from "node:path";
import { Storage } from "@google-cloud/storage";

/**
 * Fotos do Instagram.
 * - Produção: bucket privado do Google Cloud (MIDIA_BUCKET, padrão dluxo-instagram-midia),
 *   acessado pela conta de serviço do site, sem chave.
 * - Desenvolvimento: se MIDIA_LOCAL_DIR existir, grava numa pasta local.
 * As fotos chegam ao público (e ao Instagram) só pela rota /api/midia/[...caminho].
 */
const BUCKET = process.env.MIDIA_BUCKET?.trim() || "dluxo-instagram-midia";
const LOCAL_DIR = process.env.MIDIA_LOCAL_DIR?.trim();

let storage: Storage | null = null;
function bucket() {
  storage ??= new Storage();
  return storage.bucket(BUCKET);
}

const CAMINHO_VALIDO = /^instagram\/\d{4}-\d{2}\/[0-9a-f-]{36}\.(jpg|mp4)$/;

export function caminhoValido(caminho: string) {
  return CAMINHO_VALIDO.test(caminho);
}

export function tipoConteudo(caminho: string) {
  return caminho.endsWith(".mp4") ? "video/mp4" : "image/jpeg";
}

export const MAX_BYTES_VIDEO = 300 * 1024 * 1024;

export function novoCaminhoVideo() {
  const mes = new Date().toISOString().slice(0, 7);
  return `instagram/${mes}/${randomUUID()}.mp4`;
}

/**
 * Abre um envio direto do navegador para o bucket (vídeos são grandes demais para passar pelo site).
 * Devolve a URL de envio de uso único; o navegador faz PUT do arquivo nela.
 * Em desenvolvimento local, aponta para a rota local de envio.
 */
export async function abrirEnvioVideo(caminho: string, origem: string): Promise<string> {
  if (!caminhoValido(caminho) || !caminho.endsWith(".mp4")) throw new Error("Caminho de vídeo inválido.");
  if (LOCAL_DIR) return `/api/admin/instagram/videos/local?caminho=${encodeURIComponent(caminho)}`;
  const [url] = await bucket().file(caminho).createResumableUpload({
    origin: origem,
    metadata: { contentType: "video/mp4", cacheControl: "public, max-age=31536000, immutable" },
  });
  return url;
}

/** Só para desenvolvimento local: grava o vídeo enviado na pasta local. */
export async function gravarVideoLocal(caminho: string, conteudo: Buffer) {
  if (!LOCAL_DIR || !caminhoValido(caminho)) throw new Error("Envio local desligado.");
  const destino = path.join(LOCAL_DIR, caminho);
  await mkdir(path.dirname(destino), { recursive: true });
  await writeFile(destino, conteudo);
}

/** Tamanho do arquivo guardado, ou null se não existe. */
export async function tamanhoMidia(caminho: string): Promise<number | null> {
  if (!caminhoValido(caminho)) return null;
  try {
    if (LOCAL_DIR) return (await stat(path.join(LOCAL_DIR, caminho))).size;
    const [meta] = await bucket().file(caminho).getMetadata();
    return Number(meta.size ?? 0);
  } catch {
    return null;
  }
}

/** Lê a mídia em fluxo (vídeos não cabem inteiros na memória do servidor). */
export async function abrirLeituraMidia(
  caminho: string
): Promise<{ corpo: ReadableStream<Uint8Array>; tamanho: number } | null> {
  const tamanho = await tamanhoMidia(caminho);
  if (tamanho === null) return null;
  const fluxo = LOCAL_DIR
    ? createReadStream(path.join(LOCAL_DIR, caminho))
    : bucket().file(caminho).createReadStream();
  return { corpo: Readable.toWeb(fluxo) as ReadableStream<Uint8Array>, tamanho };
}

export async function salvarFoto(jpeg: Buffer): Promise<string> {
  const mes = new Date().toISOString().slice(0, 7);
  const caminho = `instagram/${mes}/${randomUUID()}.jpg`;
  if (LOCAL_DIR) {
    const destino = path.join(LOCAL_DIR, caminho);
    await mkdir(path.dirname(destino), { recursive: true });
    await writeFile(destino, jpeg);
    return caminho;
  }
  await bucket().file(caminho).save(jpeg, {
    contentType: "image/jpeg",
    resumable: false,
    metadata: { cacheControl: "public, max-age=31536000, immutable" },
  });
  return caminho;
}

export async function lerFoto(caminho: string): Promise<Buffer | null> {
  if (!caminhoValido(caminho)) return null;
  try {
    if (LOCAL_DIR) return await readFile(path.join(LOCAL_DIR, caminho));
    const [conteudo] = await bucket().file(caminho).download();
    return conteudo;
  } catch {
    return null;
  }
}

export async function apagarFoto(caminho: string): Promise<void> {
  if (!caminhoValido(caminho)) return;
  if (LOCAL_DIR) {
    await rm(path.join(LOCAL_DIR, caminho), { force: true });
    return;
  }
  await bucket().file(caminho).delete({ ignoreNotFound: true });
}

export function urlPublicaFoto(caminho: string) {
  const base = (process.env.SITE_URL?.trim() || "https://dluxoplanejados.com.br").replace(/\/$/, "");
  return `${base}/api/midia/${caminho}`;
}
