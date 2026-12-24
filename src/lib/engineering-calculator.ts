export type ModuleTypology =
  | "PAINEL_LISO"
  | "PAINEL_RIPADO_USINADO"
  | "FORRO_MADEIRA"
  | "AEREO"
  | "BALCAO_BAIXO"
  | "TORRE_QUENTE"
  | "GUARDA_ROUPA"
  | "CLOSET_ABERTO"
  | "GAVETEIRO_DENSO"
  | "PORTA_MIMETIZADA"
  | "CRISTALEIRA_VIDRO";

export type FinishCategory =
  | "BASICO_TX"
  | "UNICOLOR_PREMIUM"
  | "MADEIRADO"
  | "ESPECIAL_LAMINA_LACA"
  | "LAMINA_NATURAL";

export interface ExtractedModuleInput {
  name: string;
  typology: ModuleTypology;
  widthM: number;
  heightM: number;
  /** Null quando a planta não traz a profundidade; não entra no preço. */
  depthM: number | null;
  sourceTag: "PLANTA" | "ANCORA_3D" | "PARAMETRIZADO";
  doorsCount: number;
  drawersCount: number;
  slidingDoorsCount: number;
  isWetZone: boolean;
  hasCurveCnc: boolean;
  hasMiter45: boolean;
  ledMeters: number;
  /** Acabamento escrito no projeto para este móvel. Null se não houver. */
  acabamento: FinishCategory | null;
  temPortaDeVidro: boolean;
  temPortaRipada: boolean;
  temMetalon: boolean;
}

export interface PricingParametersInput {
  m2MarcenariaSimples: number;
  m2MarcenariaMedia: number;
  m2DluxoAltoPadrao: number;
  m2LojaModuladoPadrao: number;
  m2LojaModuladoAltoPadrao: number;
  bandSpreadPct: number;
  usefulSheetAreaM2: number;
  regionalMultiplier: number;
}

export interface MarketBandOutput {
  key: string;
  label: string;
  highlightDluxo: boolean;
  minBrl: number;
  maxBrl: number;
  summaryIncluded: string;
  hiddenRiskOrAdvantage: string;
}

export interface CalcmeBomItem {
  material: string;
  quantidade: number;
  unidade: "un" | "m" | "m²" | "serviço";
}

export interface EngineeringCalculationResult {
  equivalentAreaM2: number;
  frontalAreaM2: number;
  complexityScore1to5: number;
  complexityFactor: number;
  macroEstimate: {
    sheets18mmRange: string;
    sheets6mmBackRange: string;
    linearCutMetersRange: string;
    edgeBanding4SidesMetersRange: string;
    hingesWithDamperApprox: number;
    stainlessHingesWetZone: number;
    hiddenSlidesPairsApprox: number;
    straightenersPairsApprox: number;
    ledAlertLinearMeters: number;
  };
  marketBandsSalvador: MarketBandOutput[];
  backstageCalcmeItems: CalcmeBomItem[];
}

const DENSITY_WEIGHTS: Record<ModuleTypology, number> = {
  PAINEL_LISO: 0.58,
  PAINEL_RIPADO_USINADO: 0.88,
  FORRO_MADEIRA: 0.92,
  AEREO: 0.85,
  BALCAO_BAIXO: 1.0,
  TORRE_QUENTE: 1.25,
  GUARDA_ROUPA: 1.08,
  CLOSET_ABERTO: 1.18,
  GAVETEIRO_DENSO: 1.28,
  PORTA_MIMETIZADA: 1.15,
  CRISTALEIRA_VIDRO: 1.22,
};

// O preço por m² já é o de móvel em MDF, seja branco, liso ou madeirado.
const FINISH_ADDITIVE: Record<FinishCategory, number> = {
  BASICO_TX: 0,
  UNICOLOR_PREMIUM: 0,
  MADEIRADO: 0,
  ESPECIAL_LAMINA_LACA: 0.25,
  LAMINA_NATURAL: 0.6,
};

/** Peso do móvel no preço: a porta de vidro ou ripada encarece o armário comum. */
function densidade(m: ExtractedModuleInput): number {
  const base = DENSITY_WEIGHTS[m.typology] ?? 1.0;
  const vidro = m.temPortaDeVidro ? Math.max(base, DENSITY_WEIGHTS.CRISTALEIRA_VIDRO) : base;
  const ripado = DENSITY_WEIGHTS.PAINEL_RIPADO_USINADO - DENSITY_WEIGHTS.PAINEL_LISO;
  return m.temPortaRipada && m.typology !== "PAINEL_RIPADO_USINADO" ? vidro + ripado : vidro;
}

function roundTo500(val: number): number {
  return Math.max(1500, Math.round(val / 500) * 500);
}

export function calculateEnvironmentEngineering(
  modules: ExtractedModuleInput[],
  params: PricingParametersInput
): EngineeringCalculationResult {
  let frontalAreaM2 = 0;
  let equivalentAreaM2 = 0;
  let panelRearFramingM2 = 0;
  let totalHinges = 0;
  let wetZoneHinges = 0;
  let totalDrawerPairs = 0;
  let straightenerPairs = 0;
  let slidingKits = 0;
  let miter45Meters = 0;
  let curveCount = 0;
  let ledAlertMeters = 0;
  let acrescimos = 0;
  const areaPorAcabamento = new Map<FinishCategory, number>();

  for (const m of modules) {
    const safeW = Math.min(Math.max(m.widthM, 0.25), 14.0);
    const safeH = Math.min(Math.max(m.heightM, 0.25), 6.5);
    const face = safeW * safeH;
    const equivalente = face * densidade(m);

    frontalAreaM2 += face;
    equivalentAreaM2 += equivalente;
    // O acréscimo vale só para o móvel que o pede, não para o ambiente inteiro.
    acrescimos +=
      equivalente *
      ((m.acabamento ? FINISH_ADDITIVE[m.acabamento] : 0) +
        (m.hasCurveCnc ? 0.14 : 0) +
        (m.hasMiter45 ? 0.08 : 0) +
        (m.ledMeters > 0 ? 0.05 : 0));
    if (m.acabamento) {
      areaPorAcabamento.set(m.acabamento, (areaPorAcabamento.get(m.acabamento) ?? 0) + face);
    }

    if (
      m.typology === "PAINEL_LISO" ||
      m.typology === "PAINEL_RIPADO_USINADO" ||
      m.typology === "FORRO_MADEIRA"
    ) {
      panelRearFramingM2 += face * 0.3; // Regra DLUXO: +30% engradamento traseiro
    }

    // Regra DLUXO de dobradiças e desempenadores
    if (m.doorsCount > 0) {
      const hingesPerDoor = safeH <= 1.0 ? 2 : safeH <= 1.6 ? 3 : 4;
      const moduleHinges = m.doorsCount * hingesPerDoor;
      totalHinges += moduleHinges;
      if (m.isWetZone) wetZoneHinges += moduleHinges;
      if (safeH >= 1.6 || m.typology === "PORTA_MIMETIZADA") {
        straightenerPairs += m.doorsCount;
      }
    }

    if (m.slidingDoorsCount > 0) {
      slidingKits += m.slidingDoorsCount;
      if (safeH >= 1.8) straightenerPairs += m.slidingDoorsCount;
    }

    totalDrawerPairs += Math.max(0, m.drawersCount);
    if (m.hasMiter45) miter45Meters += (safeW + safeH) * 2;
    if (m.hasCurveCnc) curveCount += 1;
    ledAlertMeters += Math.max(0, m.ledMeters);
  }

  const finishCategory =
    [...areaPorAcabamento].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "UNICOLOR_PREMIUM";
  const complexityFactor = Number(
    (1 + (equivalentAreaM2 > 0 ? acrescimos / equivalentAreaM2 : 0)).toFixed(3)
  );

  frontalAreaM2 = Number(frontalAreaM2.toFixed(2));
  equivalentAreaM2 = Number(Math.max(equivalentAreaM2, 1.8).toFixed(2));

  // Perda técnica conforme padrão DLUXO (15% unicolor, 20% madeirado/45°, 25% curva)
  const wasteMultiplier =
    curveCount > 0
      ? 1.25
      : finishCategory === "MADEIRADO" ||
        finishCategory === "ESPECIAL_LAMINA_LACA" ||
        finishCategory === "LAMINA_NATURAL" ||
        miter45Meters > 0
      ? 1.2
      : 1.15;

  const developedPanelArea18mm = equivalentAreaM2 * 2.85 * wasteMultiplier;
  const exactSheets18mm = Math.max(
    2,
    Math.ceil(developedPanelArea18mm / params.usefulSheetAreaM2)
  );
  const framingSheets15mm =
    panelRearFramingM2 > 0
      ? Math.max(1, Math.ceil((panelRearFramingM2 * 1.15) / params.usefulSheetAreaM2))
      : 0;
  const exactSheets6mm = Math.max(
    1,
    Math.ceil((frontalAreaM2 * 0.78 * 1.15) / params.usefulSheetAreaM2)
  );

  // Fitamento obrigatório nos 4 topos + 15% perda destopo
  const edgeMetersBase = Math.ceil((exactSheets18mm + framingSheets15mm) * 16.5 * 1.15);
  const cutMetersBase = Math.ceil((exactSheets18mm + exactSheets6mm + framingSheets15mm) * 18.0);

  // Nota de 1 a 5: um ponto por tipo de detalhe que dá mais trabalho.
  const complexityScore1to5 = Math.min(
    5,
    1 +
      [
        curveCount > 0,
        miter45Meters > 0,
        ledAlertMeters > 0,
        modules.some((m) => m.temPortaDeVidro || m.typology === "CRISTALEIRA_VIDRO"),
        modules.some((m) => m.temPortaRipada || m.typology === "PAINEL_RIPADO_USINADO"),
        modules.some((m) => m.temMetalon),
        modules.some((m) => m.typology === "PORTA_MIMETIZADA"),
        modules.some((m) => m.acabamento === "ESPECIAL_LAMINA_LACA" || m.acabamento === "LAMINA_NATURAL"),
      ].filter(Boolean).length
  );

  const spread = params.bandSpreadPct;
  const mult = params.regionalMultiplier || 1.0;

  const makeBand = (
    key: string,
    label: string,
    baseM2: number,
    highlightDluxo: boolean,
    summaryIncluded: string,
    hiddenRiskOrAdvantage: string
  ): MarketBandOutput => {
    const center = equivalentAreaM2 * baseM2 * complexityFactor * mult;
    return {
      key,
      label,
      highlightDluxo,
      minBrl: roundTo500(center * (1 - spread)),
      maxBrl: roundTo500(center * (1 + spread)),
      summaryIncluded,
      hiddenRiskOrAdvantage,
    };
  };

  const marketBandsSalvador: MarketBandOutput[] = [
    makeBand(
      "SIMPLES",
      "1. Marcenaria Simples (Informal)",
      params.m2MarcenariaSimples,
      false,
      "Corte manual básico, MDF comum e ferragens de entrada sem especificação anticorrosiva.",
      "Alto risco em Salvador: topos ocultos sem fita (incham e mofam), prateleiras 15mm cedendo, sem desempenador e atrasos frequentes."
    ),
    makeBand(
      "MEDIA",
      "2. Marcenaria Média Tradicional",
      params.m2MarcenariaMedia,
      false,
      "Atendimento local honesto para armários retos, geralmente caixa 15mm e frentes 18mm.",
      "Boa em módulos convencionais, mas encontra gargalo técnico em curvas CNC, meia-esquadria 45° e portas mimetizadas."
    ),
    makeBand(
      "DLUXO_ALTO_PADRAO",
      "3. Marcenaria Alto Padrão Local (Perfil DLUXO)",
      params.m2DluxoAltoPadrao,
      true,
      "Referência base 18mm integral + fundo 6mm, fitamento obrigatório nos 4 topos (ABS 1mm externo) e ferragens superiores, em MDF, no acabamento do projeto.",
      "Ponto Ótimo em Salvador: 20% a 30% abaixo das grifes moduladas entregando 100% sob medida milimétrico sem réguas de improviso."
    ),
    makeBand(
      "MODULADO_PADRAO",
      "4. Loja de Modulado Padrão",
      params.m2LojaModuladoPadrao,
      false,
      "Caixaria seriada industrial (frequentemente MDP 15mm + fundo 3mm) e parcelamento comercial.",
      "Grade engessada que exige réguas largas de fechamento nas paredes (perdendo espaço interno) e montagem terceirizada rápida."
    ),
    makeBand(
      "MODULADO_ALTO_PADRAO",
      "5. Loja / Franquia de Modulado Alto Padrão",
      params.m2LojaModuladoAltoPadrao,
      false,
      "Marcas de grife do eixo Caminho das Árvores / Al. das Espatódeas com showroom luxuoso e garantia fabril.",
      "Custo inflado em 25% a 45% por royalties, vitrine e frete RS/SC -> BA (~3.000 km), com reposição de 25 a 45 dias se houver avaria."
    ),
  ];

  // Lista oculta pronta para o CALCME no Painel Admin da DLUXO
  const backstageCalcmeItems: CalcmeBomItem[] = [
    {
      material: `Chapa MDF 18mm Padrão Principal (${finishCategory}) - Base 4,90m²`,
      quantidade: exactSheets18mm,
      unidade: "un",
    },
    {
      material: "Chapa MDF 6mm Fundos Estruturais",
      quantidade: exactSheets6mm,
      unidade: "un",
    },
    {
      material: "Fita de Borda ABS 1mm / 22mm Vedação Integral 4 Topos (c/ +15% destopo)",
      quantidade: edgeMetersBase,
      unidade: "m",
    },
  ];

  if (framingSheets15mm > 0) {
    backstageCalcmeItems.push({
      material: "Chapa MDF Cru/Branco 15mm (Engradamento Traseiro Painel/Forro +30%)",
      quantidade: framingSheets15mm,
      unidade: "un",
    });
  }
  if (totalHinges - wetZoneHinges > 0) {
    backstageCalcmeItems.push({
      material: "Dobradiça Reta c/ Amortecedor Integrado",
      quantidade: totalHinges - wetZoneHinges,
      unidade: "un",
    });
  }
  if (wetZoneHinges > 0) {
    backstageCalcmeItems.push({
      material: "Dobradiça Inox 304 c/ Amortecedor (Proteção Área Úmida / Maresia)",
      quantidade: wetZoneHinges,
      unidade: "un",
    });
  }
  if (totalDrawerPairs > 0) {
    backstageCalcmeItems.push({
      material: "Par Corrediça Oculta Extração Total c/ Amortecedor",
      quantidade: totalDrawerPairs,
      unidade: "un",
    });
  }
  if (straightenerPairs > 0) {
    backstageCalcmeItems.push({
      material: "Par Desempenador Metálico Embutido p/ Portas Altas (>= 1,60m)",
      quantidade: straightenerPairs,
      unidade: "un",
    });
  }
  if (slidingKits > 0) {
    backstageCalcmeItems.push({
      material: "Kit Sistema Deslizante Homologado c/ Amortecimento",
      quantidade: slidingKits,
      unidade: "un",
    });
  }
  if (miter45Meters > 0) {
    backstageCalcmeItems.push({
      material: "Serviço de Corte e Acabamento em Bisotê 45° (Meia-Esquadria)",
      quantidade: Math.ceil(miter45Meters),
      unidade: "m",
    });
  }
  if (curveCount > 0) {
    backstageCalcmeItems.push({
      material: "Serviço de Usinagem CNC - Conformação de Elementos Curvos",
      quantidade: curveCount,
      unidade: "serviço",
    });
  }

  return {
    equivalentAreaM2,
    frontalAreaM2,
    complexityScore1to5,
    complexityFactor,
    macroEstimate: {
      sheets18mmRange: `${Math.max(2, exactSheets18mm - 1)} a ${exactSheets18mm + 2} chapas equiv. (18 mm)`,
      sheets6mmBackRange: `${exactSheets6mm} a ${exactSheets6mm + 1} chapas (fundos 6 mm)`,
      linearCutMetersRange: `${Math.round(cutMetersBase * 0.9)} m a ${Math.round(cutMetersBase * 1.12)} m lineares`,
      edgeBanding4SidesMetersRange: `${Math.round(edgeMetersBase * 0.9)} m a ${Math.round(edgeMetersBase * 1.12)} m (4 topos + ABS 1 mm ext.)`,
      hingesWithDamperApprox: totalHinges,
      stainlessHingesWetZone: wetZoneHinges,
      hiddenSlidesPairsApprox: totalDrawerPairs,
      straightenersPairsApprox: straightenerPairs,
      ledAlertLinearMeters: Number(ledAlertMeters.toFixed(1)),
    },
    marketBandsSalvador,
    backstageCalcmeItems,
  };
}
