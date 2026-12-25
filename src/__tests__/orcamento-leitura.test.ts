import { beforeEach, describe, expect, it, vi } from "vitest";
import { plantaAceita } from "./planta-exemplo";

const generateContent = vi.hoisted(() => vi.fn());
vi.mock("@/lib/ai/gemini-client", () => ({
  GEMINI_MODEL_ORCAMENTO: "modelo-teste",
  getGeminiClient: () => ({ models: { generateContent } }),
}));

import { runDluxoInsightRoomAgent, type RoomAnalysisRequest } from "@/lib/ai/dluxo-insight-agent";
import { conferirPlanta, type PlantaLida } from "@/lib/orcamento-planta";

const pedido: RoomAnalysisRequest = {
  roomName: "Cozinha",
  roomType: "COZINHA_GOURMET",
  constructionStage: "PRE_PINTURA",
  modelo: { tipo: "COZINHA_GOURMET" },
  files: [{ fileName: "planta.pdf", mimeType: "application/pdf", base64Data: "AAAA" }],
  suppliers: [],
  pricingParams: {
    m2MarcenariaSimples: 1000,
    m2MarcenariaMedia: 1500,
    m2DluxoAltoPadrao: 2000,
    m2LojaModuladoPadrao: 2000,
    m2LojaModuladoAltoPadrao: 3000,
    bandSpreadPct: 0.12,
    usefulSheetAreaM2: 4.5,
    regionalMultiplier: 1,
  },
};

const planta = plantaAceita as PlantaLida;
const [gabinete, torre] = planta.moveis;

describe("Leitura da planta pela IA", () => {
  beforeEach(() => {
    generateContent.mockReset();
  });

  it("calcula com as cotas transcritas", async () => {
    generateContent.mockResolvedValue({ text: JSON.stringify(plantaAceita) });
    const r = await runDluxoInsightRoomAgent(pedido);
    if (!r.ok) throw new Error(r.motivo);
    const enviado = generateContent.mock.calls[0][0];
    expect(enviado.contents[0].parts[0].text).toContain("Cozinha ou espaço gourmet");
    expect(enviado.contents[0].parts).toHaveLength(2);
    expect(r.report.scopeIdentified.includedItems.map((i) => i.dimensionsLabel)).toEqual([
      "2.40m (L) × 0.90m (A) × 0.60m (P)",
      "0.70m (L) × 2.40m (A)",
    ]);
  });

  it("não sugere WFP, naval nem outro material que o projeto não pede", async () => {
    generateContent.mockResolvedValue({ text: JSON.stringify(plantaAceita) });
    const naval = {
      category: "SUBSTRATO_NAVAL",
      brand: "Placa WFP",
      modelName: "Compensado Naval",
      tier: "UPGRADE_PREMIUM",
      technicalSummary: "",
      applicationHint: "",
    };
    const r = await runDluxoInsightRoomAgent({ ...pedido, suppliers: [naval] });
    if (!r.ok) throw new Error(r.motivo);
    expect(JSON.stringify(r.report)).not.toMatch(/wfp|naval|ultra/i);
    expect(r.report.scopeIdentified.includedItems[0].notes).toContain("MDF Branco TX");
  });

  it("recusa ou falha em vez de estimar", async () => {
    generateContent.mockResolvedValueOnce({ text: JSON.stringify({ ...plantaAceita, situacao: "NAO_E_PLANTA" }) });
    expect(await runDluxoInsightRoomAgent(pedido)).toEqual({ ok: false, motivo: "NAO_E_PLANTA" });
    generateContent.mockResolvedValueOnce({ text: '{"situacao": "ACE' });
    await expect(runDluxoInsightRoomAgent(pedido)).rejects.toMatchObject({ gastou: true });
    generateContent.mockRejectedValueOnce(new Error("fora do ar"));
    await expect(runDluxoInsightRoomAgent(pedido)).rejects.toMatchObject({ gastou: false });
  });
});

describe("Conferência das cotas", () => {
  it("não aceita planta com menos de 3 cotas, mesmo que a IA aceite", () => {
    expect(conferirPlanta({ ...planta, cotasLidas: ["120", "90"] })).toEqual({ ok: false, motivo: "SEM_COTAS" });
  });

  it("deixa fora do preço o móvel com cota que não está na planta", () => {
    const r = conferirPlanta({
      ...planta,
      moveis: [gabinete, gabinete, gabinete, { ...torre, larguraCotas: ["85"] }],
    });
    expect(r).toMatchObject({ ok: true, semMedida: ["Torre quente"], semMovel: [] });
  });

  it("recusa quando falta medida na maioria dos móveis", () => {
    const semAltura = { ...torre, alturaCotas: [] };
    const r = conferirPlanta({ ...planta, moveis: [gabinete, semAltura, semAltura] });
    expect(r).toEqual({ ok: false, motivo: "SEM_DETALHAMENTO" });
  });

  it("não orça projeto sem os acabamentos escritos", () => {
    const semMaterial = planta.moveis.map((m) => ({ ...m, material: "" }));
    expect(conferirPlanta({ ...planta, moveis: semMaterial })).toEqual({ ok: false, motivo: "SEM_ACABAMENTO" });
  });

  it("avisa o móvel que está no projeto e a IA não contou", () => {
    const legendas = [...planta.legendas, { codigo: "L3", texto: "Cristaleira em MDF Carvalho" }];
    expect(conferirPlanta({ ...planta, legendas, moveis: [gabinete, gabinete, torre] })).toMatchObject({
      ok: true,
      semMovel: ["Cristaleira em MDF Carvalho"],
    });
  });

  it("não mostra preço quando muitos móveis ficaram de fora", () => {
    const legendas = [...planta.legendas, { codigo: "L3", texto: "Cristaleira" }, { codigo: "L4", texto: "Painel" }];
    expect(conferirPlanta({ ...planta, legendas })).toEqual({ ok: false, motivo: "LEITURA_INCOMPLETA" });
  });

  it("não confunde perfil de alumínio com metalon", () => {
    const metalon = (texto: string) => {
      const legendas = [{ codigo: "L1", texto }, planta.legendas[1]];
      const r = conferirPlanta({ ...planta, legendas, moveis: [{ ...gabinete, temMetalon: true }, torre] });
      return r.ok && r.modulos[0].temMetalon;
    };
    expect(metalon("Portas de giro em espelho com perfis metálicos pretos")).toBe(false);
    expect(metalon("Estante com estrutura em metalon preto")).toBe(true);
  });

  it("mede prateleira fina", () => {
    const prateleira = { ...gabinete, unidade: "M" as const, larguraCotas: ["2,80"], alturaCotas: ["0,04"], profundidadeCotas: [] };
    const r = conferirPlanta({ ...planta, cotasLidas: ["2,80", "0,04", "1"], legendas: [], moveis: [prateleira] });
    expect(r).toMatchObject({ ok: true, modulos: [{ widthM: 2.8, heightM: 0.04 }] });
  });

  it.each([
    ["M", ".85", 0.85],
    ["M", "2,40", 2.4],
    ["CM", "240", 2.4],
    ["CM", "62,5", 0.625],
    ["MM", "2400", 2.4],
    ["MM", "2.400", 2.4],
    ["M", "L = 2.40 m", 2.4],
  ] as const)("entende %s %s", (unidade, cota, esperado) => {
    const movel = { ...gabinete, unidade, larguraCotas: [cota], alturaCotas: [cota], profundidadeCotas: [] };
    const r = conferirPlanta({ ...planta, cotasLidas: [cota, "1", "2"], legendas: [], moveis: [movel] });
    if (!r.ok) throw new Error(r.motivo);
    expect(r.modulos[0].widthM).toBeCloseTo(esperado, 3);
  });

  it("não soma texto com dois números nem unidade trocada", () => {
    for (const cota of ["60x90", "0,60"]) {
      const movel = { ...gabinete, larguraCotas: [cota] };
      expect(conferirPlanta({ ...planta, cotasLidas: [cota, "90", "60", "1"], moveis: [movel] }).ok).toBe(false);
    }
  });
});
