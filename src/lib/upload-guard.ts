import { PDFDocument } from "pdf-lib";

export interface UploadGuardLimits {
  maxFileSizeMb: number;
  maxPdfPagesPerRoom: number;
  maxTotalPdfPages: number;
}

export const DEFAULT_UPLOAD_LIMITS: UploadGuardLimits = {
  maxFileSizeMb: 10,
  maxPdfPagesPerRoom: 5,
  maxTotalPdfPages: 12,
};

export interface FileInspectionResult {
  allowed: boolean;
  requiresPageSelection: boolean;
  pageCount?: number;
  sizeMb: number;
  reason?: string;
}

export async function inspectUploadedBuffer(
  buffer: Uint8Array,
  mimeType: string,
  fileName: string,
  limits: UploadGuardLimits = DEFAULT_UPLOAD_LIMITS
): Promise<FileInspectionResult> {
  const sizeMb = Number((buffer.byteLength / (1024 * 1024)).toFixed(2));

  if (sizeMb > limits.maxFileSizeMb) {
    return {
      allowed: false,
      requiresPageSelection: false,
      sizeMb,
      reason: `O arquivo "${fileName}" possui ${sizeMb} MB e excede o limite máximo de ${limits.maxFileSizeMb} MB por arquivo.`,
    };
  }

  const isPdf =
    mimeType === "application/pdf" || fileName.toLowerCase().endsWith(".pdf");

  if (isPdf) {
    try {
      const pdfDoc = await PDFDocument.load(buffer, { ignoreEncryption: true });
      const pageCount = pdfDoc.getPageCount();

      if (pageCount > limits.maxPdfPagesPerRoom) {
        return {
          allowed: false,
          requiresPageSelection: true,
          pageCount,
          sizeMb,
          reason: `O PDF "${fileName}" possui ${pageCount} páginas. O limite é de até ${limits.maxPdfPagesPerRoom} páginas por ambiente para evitar envio de cadernos completos.`,
        };
      }

      return {
        allowed: true,
        requiresPageSelection: false,
        pageCount,
        sizeMb,
      };
    } catch {
      return {
        allowed: false,
        requiresPageSelection: false,
        sizeMb,
        reason: `Não foi possível ler o PDF "${fileName}". Verifique se o arquivo não está corrompido ou protegido por senha.`,
      };
    }
  }

  const validImage =
    mimeType.startsWith("image/") ||
    /\.(png|jpg|jpeg|webp)$/i.test(fileName);

  if (!validImage) {
    return {
      allowed: false,
      requiresPageSelection: false,
      sizeMb,
      reason: `Formato não suportado em "${fileName}". Envie apenas PDF (planta/vistas) ou imagens (JPG, PNG, WEBP).`,
    };
  }

  return {
    allowed: true,
    requiresPageSelection: false,
    sizeMb,
  };
}

export async function extractSelectedPdfPages(
  sourceBuffer: Uint8Array,
  zeroBasedPageIndices: number[],
  maxPages: number = DEFAULT_UPLOAD_LIMITS.maxPdfPagesPerRoom
): Promise<Uint8Array> {
  if (zeroBasedPageIndices.length === 0) {
    throw new Error("Selecione ao menos 1 página do PDF.");
  }
  if (zeroBasedPageIndices.length > maxPages) {
    throw new Error(`Selecione no máximo ${maxPages} páginas para este ambiente.`);
  }

  const srcDoc = await PDFDocument.load(sourceBuffer, { ignoreEncryption: true });
  const total = srcDoc.getPageCount();
  const validIndices = zeroBasedPageIndices.filter((i) => i >= 0 && i < total);

  if (validIndices.length === 0) {
    throw new Error("Índices de página inválidos para o PDF selecionado.");
  }

  const newDoc = await PDFDocument.create();
  const copiedPages = await newDoc.copyPages(srcDoc, validIndices);
  for (const page of copiedPages) {
    newDoc.addPage(page);
  }

  return await newDoc.save();
}
