import { beforeEach, describe, expect, it, vi } from "vitest";

const generateContent = vi.hoisted(() => vi.fn());
vi.mock("@/lib/ai/gemini-client", () => ({
  GEMINI_MODEL_ORCAMENTO: "modelo-teste",
  getGeminiClient: () => ({ models: { generateContent } }),
}));

import { runDluxoInsightRoomAgent, type RoomAnalysisRequest } from "@/lib/ai/dluxo-insight-agent";

const pedido: RoomAnalysisRequest = {
  roomName: "Cozinha",
  roomType: "COZINHA_GOURMET",
  constructionStage: "PRE_PINTURA",
  modelo: {
    tipo: "COZINHA_GOURMET",
    parede: 3.8,
    segundaParede: null,
    altura: 2.6,
    moveis: ["inferior"],
    acabamento: "MADEIRADO",
  },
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

describe("Leitura do projeto pela IA", () => {
  beforeEach(() => {
    generateContent.mockReset();
  });

  it("manda o modelo preenchido e usa os móveis lidos", async () => {
    generateContent.mockResolvedValue({
      text: JSON.stringify({
        executiveSummary: "Resumo da IA.",
        excludedItems: [],
        modules: [
          {
            name: "Gabinete lido na planta", typology: "BALCAO_BAIXO", widthM: 3.1, heightM: 0.9, depthM: 0.6,
            sourceTag: "PLANTA", doorsCount: 4, drawersCount: 2, slidingDoorsCount: 0,
            isWetZone: true, hasCurveCnc: false, hasMiter45: false, ledMeters: 0,
          },
        ],
      }),
    });
    const r = await runDluxoInsightRoomAgent(pedido);
    const enviado = generateContent.mock.calls[0][0];
    expect(enviado.model).toBe("modelo-teste");
    expect(enviado.contents[0].parts[0].text).toContain("Parede principal: 3,80 m.");
    expect(enviado.contents[0].parts).toHaveLength(2);
    expect(r.lidoPelaIa).toBe(true);
    expect(r.scopeIdentified.includedItems[0].title).toBe("Gabinete lido na planta");
  });

  it("se a IA falhar ou não houver saldo, calcula pelo modelo e diz que não leu", async () => {
    generateContent.mockRejectedValue(new Error("fora do ar"));
    const falhou = await runDluxoInsightRoomAgent(pedido);
    const semSaldo = await runDluxoInsightRoomAgent({ ...pedido, files: [] });
    expect(generateContent).toHaveBeenCalledTimes(1);
    for (const r of [falhou, semSaldo]) {
      expect(r.lidoPelaIa).toBe(false);
      expect(r.scopeIdentified.includedItems.map((i) => i.title)).toEqual(["Armário de baixo, sob a bancada"]);
    }
  });
});
