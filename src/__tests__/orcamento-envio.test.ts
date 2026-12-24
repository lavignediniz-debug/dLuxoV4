import { describe, expect, it } from "vitest";
import { PDFDocument } from "pdf-lib";
import { emParalelo, separarEnvio, type ArquivoEnviado } from "@/lib/orcamento-envio";
import { AMBIENTES_POR_ENVIO, ARQUIVOS_POR_AMBIENTE } from "@/lib/orcamento-limites";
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

const ambiente = (roomName: string, files: ArquivoEnviado[]) => ({
  roomName,
  roomType: "COZINHA_GOURMET",
  files,
});

describe("Envio do orçamento: orça o que der e avisa o resto", () => {
  it("aceita mais de 4 ambientes e mais de 12 páginas somadas", async () => {
    const rooms = await Promise.all(
      Array.from({ length: 6 }, async (_, i) => ambiente(`A${i}`, [await pdf(`p${i}.pdf`, 5)]))
    );
    const r = await separarEnvio(rooms, DEFAULT_UPLOAD_LIMITS);
    expect(r.aceitos).toHaveLength(6);
    expect(r.avisos).toEqual([]);
  });

  it("deixa de fora só o arquivo com problema e mantém o ambiente", async () => {
    const r = await separarEnvio(
      [ambiente("Cozinha", [imagem("enorme.jpg", 11), await pdf("caderno.pdf", 30), imagem("ok.jpg")])],
      DEFAULT_UPLOAD_LIMITS
    );
    expect(r.aceitos[0].files.map((f) => f.fileName)).toEqual(["ok.jpg"]);
    expect(r.avisos).toHaveLength(2);
  });

  it("pula ambiente sem arquivo válido e preserva o índice original dos outros", async () => {
    const r = await separarEnvio(
      [ambiente("Cozinha", [imagem("enorme.jpg", 11)]), ambiente("Quarto", [imagem("ok.jpg")])],
      DEFAULT_UPLOAD_LIMITS
    );
    expect(r.aceitos.map((a) => [a.roomName, a.indice])).toEqual([["Quarto", 1]]);
    expect(r.avisos.join(" ")).toContain('"Cozinha" ficou sem arquivo válido');
  });

  it("respeita os tetos de tamanho total, arquivos e ambientes", async () => {
    const total = await separarEnvio(
      [ambiente("A", [imagem("1.jpg", 9), imagem("2.jpg", 8), imagem("3.jpg", 5), imagem("4.jpg")])],
      DEFAULT_UPLOAD_LIMITS
    );
    expect(total.aceitos[0].files.map((f) => f.fileName)).toEqual(["1.jpg", "2.jpg", "4.jpg"]);

    const muitos = await separarEnvio(
      Array.from({ length: AMBIENTES_POR_ENVIO + 1 }, (_, i) =>
        ambiente(`A${i}`, Array.from({ length: i === 0 ? ARQUIVOS_POR_AMBIENTE + 1 : 1 }, (_, j) => imagem(`${i}-${j}.jpg`)))
      ),
      DEFAULT_UPLOAD_LIMITS
    );
    expect(muitos.aceitos).toHaveLength(AMBIENTES_POR_ENVIO);
    expect(muitos.aceitos[0].files).toHaveLength(ARQUIVOS_POR_AMBIENTE);
    expect(muitos.avisos).toHaveLength(2);
  });

  it("emParalelo mantém a ordem e não passa do limite", async () => {
    let ativos = 0;
    let pico = 0;
    const r = await emParalelo([30, 5, 20, 1, 10], 2, async (ms, i) => {
      pico = Math.max(pico, ++ativos);
      await new Promise((ok) => setTimeout(ok, ms));
      ativos--;
      return i;
    });
    expect(r).toEqual([0, 1, 2, 3, 4]);
    expect(pico).toBe(2);
  });
});
