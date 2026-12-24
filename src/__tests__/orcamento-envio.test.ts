import { describe, expect, it } from "vitest";
import { PDFDocument } from "pdf-lib";
import { separarArquivos, type ArquivoEnviado } from "@/lib/orcamento-envio";
import { ARQUIVOS_POR_ORCAMENTO, PAGINAS_POR_PDF } from "@/lib/orcamento-limites";
import { DEFAULT_UPLOAD_LIMITS } from "@/lib/upload-guard";

const imagem = (fileName: string, mb = 0.01): ArquivoEnviado => ({
  fileName,
  mimeType: "image/jpeg",
  base64Data: Buffer.alloc(Math.round(mb * 1024 * 1024)).toString("base64"),
});

const pdf = async (fileName: string, paginas: number): Promise<ArquivoEnviado> => {
  const doc = await PDFDocument.create();
  for (let i = 0; i < paginas; i++) doc.addPage();
  return {
    fileName,
    mimeType: "application/pdf",
    base64Data: Buffer.from(await doc.save()).toString("base64"),
  };
};

const nomes = (r: { aceitos: ArquivoEnviado[] }) => r.aceitos.map((f) => f.fileName);

describe("Arquivos do orçamento: usa o que der e avisa o resto", () => {
  it("deixa de fora só o arquivo com problema", async () => {
    const r = await separarArquivos(
      [
        imagem("enorme.jpg", 11),
        await pdf("caderno.pdf", PAGINAS_POR_PDF + 1),
        await pdf("planta.pdf", PAGINAS_POR_PDF),
        imagem("ok.jpg"),
      ],
      DEFAULT_UPLOAD_LIMITS
    );
    expect(nomes(r)).toEqual(["planta.pdf", "ok.jpg"]);
    expect(r.avisos).toHaveLength(2);
  });

  it("respeita o tamanho total e a quantidade de arquivos", async () => {
    const total = await separarArquivos(
      [imagem("1.jpg", 9), imagem("2.jpg", 8), imagem("3.jpg", 5), imagem("4.jpg")],
      DEFAULT_UPLOAD_LIMITS
    );
    expect(nomes(total)).toEqual(["1.jpg", "2.jpg", "4.jpg"]);

    const muitos = await separarArquivos(
      Array.from({ length: ARQUIVOS_POR_ORCAMENTO + 1 }, (_, i) => imagem(`${i}.jpg`)),
      DEFAULT_UPLOAD_LIMITS
    );
    expect(muitos.aceitos).toHaveLength(ARQUIVOS_POR_ORCAMENTO);
    expect(muitos.avisos).toHaveLength(1);
  });
});
