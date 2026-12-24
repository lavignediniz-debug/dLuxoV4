import { DEFAULT_UPLOAD_LIMITS, inspectUploadedBuffer, type UploadGuardLimits } from "@/lib/upload-guard";
import { ARQUIVOS_POR_ORCAMENTO, LIMITE_TOTAL_MB, PAGINAS_POR_ORCAMENTO } from "@/lib/orcamento-limites";

export interface ArquivoEnviado {
  fileName: string;
  mimeType: string;
  base64Data: string;
}

/**
 * Fica com os arquivos que dá para ler e devolve um aviso para cada um deixado
 * de fora, em vez de recusar o envio inteiro por causa de um deles.
 */
export async function separarArquivos(
  enviados: ArquivoEnviado[],
  limites: Pick<UploadGuardLimits, "maxFileSizeMb">
): Promise<{ aceitos: ArquivoEnviado[]; avisos: string[] }> {
  const aceitos: ArquivoEnviado[] = [];
  const avisos: string[] = [];
  let bytesAceitos = 0;
  let paginasAceitas = 0;

  for (const f of enviados) {
    if (aceitos.length >= ARQUIVOS_POR_ORCAMENTO) {
      avisos.push(`"${f.fileName}" ficou de fora: usamos até ${ARQUIVOS_POR_ORCAMENTO} arquivos.`);
      continue;
    }
    const bytes = Buffer.from(f.base64Data ?? "", "base64");
    if (bytesAceitos + bytes.byteLength > LIMITE_TOTAL_MB * 1024 * 1024) {
      avisos.push(`"${f.fileName}" ficou de fora: o envio passou de ${LIMITE_TOTAL_MB} MB no total.`);
      continue;
    }
    const check = await inspectUploadedBuffer(bytes, f.mimeType, f.fileName, {
      ...DEFAULT_UPLOAD_LIMITS,
      ...limites,
      maxPdfPagesPerRoom: PAGINAS_POR_ORCAMENTO,
    });
    if (!check.allowed) {
      avisos.push(check.reason ?? `"${f.fileName}" ficou de fora.`);
      continue;
    }
    const paginas = check.pageCount ?? 1;
    if (paginasAceitas + paginas > PAGINAS_POR_ORCAMENTO) {
      avisos.push(`"${f.fileName}" ficou de fora: o envio passou de ${PAGINAS_POR_ORCAMENTO} páginas no total.`);
      continue;
    }
    bytesAceitos += bytes.byteLength;
    paginasAceitas += paginas;
    aceitos.push(f);
  }

  return { aceitos, avisos };
}
