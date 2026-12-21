import { randomUUID } from "node:crypto";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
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

const CAMINHO_VALIDO = /^instagram\/\d{4}-\d{2}\/[0-9a-f-]{36}\.jpg$/;

export function caminhoValido(caminho: string) {
  return CAMINHO_VALIDO.test(caminho);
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
