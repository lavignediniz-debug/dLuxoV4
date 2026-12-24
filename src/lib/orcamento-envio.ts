import { inspectUploadedBuffer, type UploadGuardLimits } from "@/lib/upload-guard";
import { AMBIENTES_POR_ENVIO, ARQUIVOS_POR_AMBIENTE, LIMITE_TOTAL_MB } from "@/lib/orcamento-limites";

export interface ArquivoEnviado {
  fileName: string;
  mimeType: string;
  base64Data: string;
}

export interface AmbienteEnviado {
  roomName: string;
  roomType: string;
  userAnchorMeters?: number;
  files: ArquivoEnviado[];
}

export type AmbienteAceito = AmbienteEnviado & { indice: number };

/**
 * Fica com tudo o que dá para orçar e devolve um aviso para cada item deixado
 * de fora, em vez de recusar o envio inteiro por causa de um arquivo.
 */
export async function separarEnvio(
  rooms: AmbienteEnviado[],
  limites: UploadGuardLimits
): Promise<{ aceitos: AmbienteAceito[]; avisos: string[] }> {
  const aceitos: AmbienteAceito[] = [];
  const avisos: string[] = [];
  let bytesAceitos = 0;

  if (rooms.length > AMBIENTES_POR_ENVIO) {
    avisos.push(
      `Orçamos os primeiros ${AMBIENTES_POR_ENVIO} ambientes. Para os outros, chame a gente no WhatsApp.`
    );
  }

  for (const [indice, room] of rooms.slice(0, AMBIENTES_POR_ENVIO).entries()) {
    const enviados = room.files ?? [];
    const files: ArquivoEnviado[] = [];

    for (const f of enviados) {
      if (files.length >= ARQUIVOS_POR_AMBIENTE) {
        avisos.push(`"${f.fileName}" ficou de fora: usamos até ${ARQUIVOS_POR_AMBIENTE} arquivos por ambiente.`);
        continue;
      }
      const bytes = Buffer.from(f.base64Data ?? "", "base64");
      if (bytesAceitos + bytes.byteLength > LIMITE_TOTAL_MB * 1024 * 1024) {
        avisos.push(`"${f.fileName}" ficou de fora: o envio passou de ${LIMITE_TOTAL_MB} MB no total.`);
        continue;
      }
      const check = await inspectUploadedBuffer(bytes, f.mimeType, f.fileName, limites);
      if (!check.allowed) {
        avisos.push(check.reason ?? `"${f.fileName}" ficou de fora.`);
        continue;
      }
      bytesAceitos += bytes.byteLength;
      files.push(f);
    }

    if (enviados.length > 0 && files.length === 0) {
      avisos.push(`"${room.roomName || `Ambiente ${indice + 1}`}" ficou sem arquivo válido e não entrou no orçamento.`);
      continue;
    }
    aceitos.push({ ...room, files, indice });
  }

  return { aceitos, avisos };
}

/** Executa `fn` em todos os itens, no máximo `limite` ao mesmo tempo, mantendo a ordem. */
export async function emParalelo<T, R>(
  itens: T[],
  limite: number,
  fn: (item: T, i: number) => Promise<R>
): Promise<R[]> {
  const saida = new Array<R>(itens.length);
  let proximo = 0;
  const trabalhar = async () => {
    while (proximo < itens.length) {
      const i = proximo++;
      saida[i] = await fn(itens[i], i);
    }
  };
  await Promise.all(Array.from({ length: Math.min(limite, itens.length) }, trabalhar));
  return saida;
}
