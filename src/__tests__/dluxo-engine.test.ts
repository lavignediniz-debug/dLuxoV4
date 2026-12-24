import { describe, it, expect } from "vitest";
import { PDFDocument } from "pdf-lib";
import JSZip from "jszip";
import {
  inspectUploadedBuffer,
  extractSelectedPdfPages,
} from "@/lib/upload-guard";
import {
  checkCepCoverage,
  checkMonthlyQuotaEligibility,
} from "@/lib/cep-guard";
import { calculateEnvironmentEngineering } from "@/lib/engineering-calculator";
import { generateCalcmeXlsxBuffer } from "@/lib/calcme-exporter";

describe("DLUXO 2027 — Motor de Engenharia, Guardas de Upload, CEP e CALCME", () => {
  it("bloqueia cadernos de PDF longos (> 5 páginas) e permite após recorte seletivo", async () => {
    const bigPdf = await PDFDocument.create();
    for (let i = 0; i < 30; i++) {
      bigPdf.addPage([600, 400]);
    }
    const bigBytes = await bigPdf.save();

    const blocked = await inspectUploadedBuffer(
      bigBytes,
      "application/pdf",
      "caderno_completo_arquiteto_30pags.pdf"
    );
    expect(blocked.allowed).toBe(false);
    expect(blocked.requiresPageSelection).toBe(true);
    expect(blocked.pageCount).toBe(30);

    // Recorta apenas 4 páginas úteis
    const trimmedBytes = await extractSelectedPdfPages(bigBytes, [0, 2, 5, 8], 5);
    const approved = await inspectUploadedBuffer(
      trimmedBytes,
      "application/pdf",
      "recorte_cozinha.pdf"
    );
    expect(approved.allowed).toBe(true);
    expect(approved.pageCount).toBe(4);
  });

  it("valida cobertura geográfica de Salvador (41820-420) e barra outros estados", () => {
    const regions = [
      {
        label: "Salvador",
        city: "Salvador",
        uf: "BA",
        cepStart: "40000000",
        cepEnd: "42699999",
        regionalMultiplier: 1.0,
        isActive: true,
      },
    ];

    const ssa = checkCepCoverage("41.820-420", regions);
    expect(ssa.allowed).toBe(true);
    expect(ssa.city).toBe("Salvador");

    const sp = checkCepCoverage("01310-100", regions);
    expect(sp.allowed).toBe(false);
  });

  it("respeita cota de 1 análise a cada 30 dias e permite destravamento pelo Admin", () => {
    const fiveDaysAgo = new Date(Date.now() - 5 * 24 * 60 * 60 * 1000);
    expect(checkMonthlyQuotaEligibility(fiveDaysAgo, false).allowed).toBe(false);
    expect(checkMonthlyQuotaEligibility(fiveDaysAgo, true).allowed).toBe(true);
  });

  it("posiciona a DLUXO de 20% a 30% abaixo das grifes moduladas aplicando regras reais", () => {
    const res = calculateEnvironmentEngineering(
      [
        {
          name: "Bancada Gourmet Pia",
          typology: "GAVETEIRO_DENSO",
          widthM: 3.4,
          heightM: 0.88,
          depthM: 0.62,
          sourceTag: "PLANTA",
          doorsCount: 2,
          drawersCount: 4,
          slidingDoorsCount: 0,
          isWetZone: true,
          hasCurveCnc: false,
          hasMiter45: true,
          ledMeters: 3.2,
          acabamento: "MADEIRADO",
          temPortaDeVidro: false,
          temPortaRipada: false,
          temMetalon: false,
        },
        {
          name: "Porta Mimetizada 36mm",
          typology: "PORTA_MIMETIZADA",
          widthM: 0.9,
          heightM: 2.45,
          depthM: 0.04,
          sourceTag: "ANCORA_3D",
          doorsCount: 1,
          drawersCount: 0,
          slidingDoorsCount: 0,
          isWetZone: false,
          hasCurveCnc: false,
          hasMiter45: false,
          ledMeters: 0,
          acabamento: "MADEIRADO",
          temPortaDeVidro: false,
          temPortaRipada: false,
          temMetalon: false,
        },
      ],
      {
        m2MarcenariaSimples: 1380,
        m2MarcenariaMedia: 1890,
        m2DluxoAltoPadrao: 2350,
        m2LojaModuladoPadrao: 2290,
        m2LojaModuladoAltoPadrao: 3220,
        bandSpreadPct: 0.12,
        usefulSheetAreaM2: 4.9,
        regionalMultiplier: 1.0,
      }
    );

    const dluxo = res.marketBandsSalvador.find(
      (b) => b.key === "DLUXO_ALTO_PADRAO"
    )!;
    const grife = res.marketBandsSalvador.find(
      (b) => b.key === "MODULADO_ALTO_PADRAO"
    )!;

    const dluxoMid = (dluxo.minBrl + dluxo.maxBrl) / 2;
    const grifeMid = (grife.minBrl + grife.maxBrl) / 2;
    const savingsRatio = 1 - dluxoMid / grifeMid;

    expect(savingsRatio).toBeGreaterThanOrEqual(0.2);
    expect(savingsRatio).toBeLessThanOrEqual(0.32);
    expect(res.macroEstimate.stainlessHingesWetZone).toBeGreaterThan(0);
    // Só portas de giro aqui: desempenador é para porta de correr.
    expect(res.macroEstimate.straightenersPairsApprox).toBe(0);
  });

  it("gera planilha OpenXML .xlsx válida no padrão exato do CALCME", async () => {
    const buf = await generateCalcmeXlsxBuffer([
      { material: "Chapa MDF 18mm Nogueira", quantidade: 12, unidade: "un" },
      { material: "Fita ABS 1mm 4 Topos", quantidade: 185, unidade: "m" },
    ]);

    expect(buf.byteLength).toBeGreaterThan(2000);
    const zip = await JSZip.loadAsync(buf);
    const shared = await zip.file("xl/sharedStrings.xml")!.async("string");
    expect(shared).toContain("Chapa MDF 18mm Nogueira");
    expect(shared).toContain("Material / Descrição");

    await expect(
      generateCalcmeXlsxBuffer([
        { material: "Item Invalido", quantidade: 1, unidade: "caixa_errada" },
      ])
    ).rejects.toThrow();
  });
});
