import { describe, it, expect, vi } from "vitest";
import { plantaAceita } from "./planta-exemplo";

vi.mock("@/lib/ai/gemini-client", async (original) => ({
  ...(await original<typeof import("@/lib/ai/gemini-client")>()),
  getGeminiClient: () => ({
    models: {
      // Só o orçamento manda arquivo; os agentes do Instagram seguem sem IA.
      generateContent: async ({ model }: { model: string }) => {
        if (model !== "gemini-3.5-flash-lite") throw new Error("sem IA no teste");
        return { text: JSON.stringify(plantaAceita) };
      },
    },
  }),
}));

import JSZip from "jszip";
import { POST as checkAccessPost } from "@/app/api/insight/check-access/route";
import { POST as analyzePost } from "@/app/api/insight/analyze/route";
import { GET as calcmeGet } from "@/app/api/admin/calcme/[sessionId]/route";
import { POST as instaPost } from "@/app/api/admin/instagram/route";

describe("Integração End-to-End das Rotas DLUXO 2027", () => {
  it("executa jornada completa: CEP Salvador -> Cadastro -> Orçamento -> Exportação CALCME .xlsx -> Agentes Instagram", async () => {
    const uniquePhone = `7199${Math.floor(1000000 + Math.random() * 8999999)}`;
    const uniqueEmail = `teste.${Date.now()}@dluxo.com.br`;

    // 1. Registro rápido + validação CEP 41820-420 (Caminho das Árvores)
    const regReq = new Request("http://localhost:3000/api/insight/check-access", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "REGISTER_ACCESS",
        cep: "41820-420",
        name: "Dr. Rafael Mendes",
        email: uniqueEmail,
        whatsappPhone: uniquePhone,
      }),
    });
    const regRes = await checkAccessPost(regReq);
    const regJson = await regRes.json();
    const cookies = (res: Response) =>
      res.headers.getSetCookie().map((c) => c.split(";")[0]).join("; ");
    expect(regJson.ok).toBe(true);
    expect(regJson.cepResult.allowed).toBe(true);
    expect(regJson.quota.allowed).toBe(true);

    // 2. Envio do ambiente com a planta cotada
    const analyzeReq = new Request("http://localhost:3000/api/insight/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json", cookie: cookies(regRes) },
      body: JSON.stringify({
        obraCep: "41820420",
        obraNeighborhood: "Caminho das Árvores",
        constructionStage: "PRE_PINTURA",
        architectName: "Studio Arquitetura Bahia",
        clientNotes: "Apartamento novo, quero WFP na cozinha e otimizar quarto 2",
        whatsappHumanEvalOptIn: true,
        projeto: {
          tipo: "COZINHA_GOURMET",
          acabamento: "UNICOLOR_PREMIUM",
        },
        files: [{ fileName: "cozinha.jpg", mimeType: "image/jpeg", base64Data: "AAAA" }],
      }),
    });

    const analyzeRes = await analyzePost(analyzeReq);
    const analyzeJson = await analyzeRes.json();
    expect(analyzeJson.ok).toBe(true);
    expect(typeof analyzeJson.sessionId).toBe("string");

    // 3. Verifica que a segunda tentativa no mesmo mês é barrada pela cota de 30 dias
    const secondTryRes = await checkAccessPost(
      new Request("http://localhost:3000/api/insight/check-access", {
        method: "POST",
        headers: { "Content-Type": "application/json", cookie: cookies(analyzeRes) },
        body: JSON.stringify({
          action: "REGISTER_ACCESS",
          cep: "41820-420",
          name: "Dr. Rafael Mendes",
          email: uniqueEmail,
          whatsappPhone: uniquePhone,
        }),
      })
    );
    const secondTryJson = await secondTryRes.json();
    expect(secondTryJson.quota.allowed).toBe(false);
    expect(secondTryJson.lastSessionId).toBe(analyzeJson.sessionId);

    // 4. Testa download administrativo da planilha CALCME (.xlsx) gerada nos bastidores
    const xlsxRes = await calcmeGet(
      new Request(`http://localhost:3000/api/admin/calcme/${analyzeJson.sessionId}`),
      { params: Promise.resolve({ sessionId: analyzeJson.sessionId }) }
    );
    expect(xlsxRes.status).toBe(200);
    const xlsxBytes = await xlsxRes.arrayBuffer();
    const zip = await JSZip.loadAsync(xlsxBytes);
    const stringsXml = await zip.file("xl/sharedStrings.xml")!.async("string");
    expect(stringsXml).toContain("Dobradiça Inox 304");

    // 5. Testa os Agentes do Instagram (Estrategista + Concierge 4 Camadas)
    const igConciergeRes = await instaPost(
      new Request("http://localhost:3000/api/admin/instagram", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "TEST_CONCIERGE",
          followerMessage: "Vocês trabalham com chapa resistente a água para casa em Guarajuba?",
        }),
      })
    );
    const igJson = await igConciergeRes.json();
    expect(igJson.ok).toBe(true);
    expect(igJson.response.confidence).toBeGreaterThanOrEqual(0.8);
  });
});
