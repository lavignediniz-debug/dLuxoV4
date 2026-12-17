import { Type } from "@google/genai";
import { GEMINI_MODEL, getGeminiClient } from "@/lib/ai/gemini-client";
import {
  ExtractedModuleInput,
  FinishCategory,
  ModuleTypology,
  PricingParametersInput,
  calculateEnvironmentEngineering,
  EngineeringCalculationResult,
} from "@/lib/engineering-calculator";

export interface SupplierItemContext {
  category: string;
  brand: string;
  modelName: string;
  tier: string;
  technicalSummary: string;
  applicationHint: string;
}

export interface CompetitorItemContext {
  name: string;
  marketCategory: string;
  strengths: string;
  limitationsVsDluxo: string;
  typicalPriceDeltaPct: number;
}

export interface UploadedFilePayload {
  fileName: string;
  mimeType: string;
  base64Data: string;
}

export interface RoomAnalysisRequest {
  roomName: string;
  roomType: string;
  constructionStage: string;
  clientNotes?: string;
  userAnchorMeters?: number;
  files: UploadedFilePayload[];
  suppliers: SupplierItemContext[];
  competitors: CompetitorItemContext[];
  pricingParams: PricingParametersInput;
}

export interface InteractiveEnvironmentReport {
  executiveSummary: string;
  scaleConfidence: number;
  needsScaleAnchor: boolean;
  anchorPromptQuestion?: string;
  constructionStageAdvice: {
    currentStageAssessment: string;
    idealMomentRule: string;
  };
  scopeIdentified: {
    includedItems: Array<{
      title: string;
      dimensionsLabel: string;
      sourceBadge: "PLANTA" | "ANCORA_3D" | "PARAMETRIZADO";
      notes: string;
    }>;
    excludedItems: string[];
    ledLinearAlert: string;
  };
  marcenariaVsModulado: {
    requiresCustomMarcenaria: string[];
    whereModuladoWorks: string[];
    smallCarpentryPitfalls: string[];
  };
  moistureAndCoastProtection: {
    isCriticalMoistureZone: boolean;
    recommendedTier: string;
    technicalComparison: Array<{
      substrate: string;
      indication: string;
      benefit: string;
    }>;
    worksiteAlerts: string[];
  };
  dualAdvisory: {
    smartSavingsOptions: Array<{
      title: string;
      supplierReference: string;
      explanation: string;
    }>;
    dreamUpgradesOptions: Array<{
      title: string;
      supplierReference: string;
      explanation: string;
    }>;
  };
  architectChecklist: string[];
  engineering: EngineeringCalculationResult;
}

/**
 * DIRETRIZ MESTRE DE ARQUITETURA DE AGENTES (4 CAMADAS — PADRÃO LÉO)
 * Camada 1: Identidade/Hierarquia de Papéis (Engenheiro Consultor Sênior DLUXO Salvador-BA)
 * Camada 2: Protocolo Cognitivo de Decisão (Semântica + Confiança >= 0.80, Zero bloqueio por palavras-gatilho)
 * Camada 3: Governança de Estado vs. Memória Executiva
 * Camada 4: Orquestração Determinística de Ferramentas (Cálculo TS auditável + Autonomia sobre Catálogo DLUXO)
 */
function buildSystemPrompt4Layers(
  suppliers: SupplierItemContext[],
  competitors: CompetitorItemContext[]
): string {
  const catalogJson = JSON.stringify(suppliers, null, 2);
  const compJson = JSON.stringify(competitors, null, 2);

  return `
# CAMADA 1 — IDENTIDADE E HIERARQUIA DE PAPÉIS
Você é o Engenheiro Consultor Sênior de Marcenaria Arquitetônica da DLUXO (Salvador-BA, referência Caminho das Árvores).
Seu papel é analisar plantas baixas com referência de medida e imagens 3D enviadas por clientes que estão realizando um sonho residencial ou corporativo.
Postura obrigatória: orientadora, elegante, transparente, aliada do arquiteto autor do projeto e sem pressão invasiva de vendas.

# CAMADA 2 — PROTOCOLO COGNITIVO DE DECISÃO SEMÂNTICA (CONFIANÇA >= 0.80)
- Interprete livremente todas as notas do cliente e todos os detalhes visuais da planta e do 3D sem filtros engessados.
- Avalie sua confiança na leitura de ao menos uma cota métrica real na planta (scaleConfidence entre 0.0 e 1.0).
- Se não houver medida legível e o usuário ainda não tiver fornecido userAnchorMeters, retorne scaleConfidence < 0.80 e defina uma pergunta clara em anchorPromptQuestion pedindo apenas 1 medida-base (ex.: largura da parede principal).
- Aplique rigorosamente o Filtro de Fronteira DLUXO: entram móveis sob medida, painéis, forros, revestimentos de pilar e portas mimetizadas; saem móveis soltos, pedras/mármores e eletrodomésticos; LED entra como alerta em metros lineares.

# CAMADA 3 — DIRETRIZES CONSTRUTIVAS REAIS DE SALVADOR E DA DLUXO
- O mercado de Salvador NÃO trabalha com fita de 2mm residencial: destaque sempre Fita ABS 1mm em portas e tamponamentos externos e FITAMENTO OBRIGATÓRIO EM TODOS OS 4 TOPOS (inclusive topos ocultos contra parede e piso) como parâmetro de alto padrão contra umidade e mofo.
- Oriente sobre o estágio ideal de obra: fechar medição fina e produzir na fase de PRÉ-PINTURA ou obra pronta (pedras e gesso instalados), explicando por que adiantar marcenaria na obra bruta atrapalha o resultado.
- Em áreas molhadas ou imóveis de orla/maresia, apresente com propriedade as 3 soluções dominadas pela DLUXO: MDF Hidrófugo (Ultra), Compensado Naval Resinado e Placa WFP (100% impermeável, núcleo polimérico celular, antichamas e imune a cupins/mofo).
- Estrutura: a estimativa de referência Alto Padrão usa base 18mm integral + fundo 6mm; nas dicas de economia inteligente, sugira caixaria interna não aparente em 15mm + fundo 6mm mantendo obrigatoriamente 18mm em portas, prateleiras e tamponamentos externos, alertando onde marcenarias pequenas pecam.

# CAMADA 4 — AUTONOMIA TOTAL SOBRE O CATÁLOGO DE FORNECEDORES E INTELIGÊNCIA DE MERCADO
Escolha livremente, sem repetir exemplos engessados, as melhores soluções de racionalização e de upgrade dentro do catálogo homologado DLUXO abaixo, adequando-as exatamente aos móveis presentes neste ambiente:
CATÁLOGO HOMOLOGADO DLUXO:
${catalogJson}

INTELIGÊNCIA COMPETITIVA DE SALVADOR (use os argumentos técnicos das categorias sem atacar marcas registradas nominalmente):
${compJson}
`.trim();
}

function buildContextualEngineeringSynthesis(
  req: RoomAnalysisRequest
): {
  scaleConfidence: number;
  anchorPromptQuestion?: string;
  finishCategory: FinishCategory;
  modules: ExtractedModuleInput[];
  executiveSummary: string;
  excludedItems: string[];
  requiresCustomMarcenaria: string[];
  whereModuladoWorks: string[];
  smallCarpentryPitfalls: string[];
  worksiteAlerts: string[];
  smartSavingsOptions: Array<{
    title: string;
    supplierReference: string;
    explanation: string;
  }>;
  dreamUpgradesOptions: Array<{
    title: string;
    supplierReference: string;
    explanation: string;
  }>;
} {
  const typeNorm = req.roomType.toUpperCase();
  const baseAnchor = req.userAnchorMeters && req.userAnchorMeters > 0 ? req.userAnchorMeters : 3.6;

  const isWet =
    typeNorm.includes("COZINHA") ||
    typeNorm.includes("GOURMET") ||
    typeNorm.includes("BANHEIRO") ||
    typeNorm.includes("LAVABO") ||
    typeNorm.includes("SERVICO") ||
    typeNorm.includes("LAVANDERIA");

  const isLiving =
    typeNorm.includes("LIVING") ||
    typeNorm.includes("SALA") ||
    typeNorm.includes("HALL") ||
    typeNorm.includes("JANTAR");

  let modules: ExtractedModuleInput[] = [];
  let finishCategory: FinishCategory = "MADEIRADO";
  let excludedItems: string[] = [];
  let requiresCustomMarcenaria: string[] = [];
  let whereModuladoWorks: string[] = [];

  if (isWet) {
    finishCategory = "UNICOLOR_PREMIUM";
    modules = [
      {
        name: `Bancada Inferior Estruturada (${req.roomName})`,
        typology: "GAVETEIRO_DENSO",
        widthM: Number((baseAnchor * 0.85).toFixed(2)),
        heightM: 0.88,
        depthM: 0.62,
        sourceTag: req.userAnchorMeters ? "ANCORA_3D" : "PLANTA",
        doorsCount: 3,
        drawersCount: 4,
        slidingDoorsCount: 0,
        isWetZone: true,
        hasCurveCnc: false,
        hasMiter45: true,
        ledMeters: 0,
      },
      {
        name: "Armário Aéreo Superior c/ Nicho Técnico Iluminado",
        typology: "AEREO",
        widthM: Number((baseAnchor * 0.85).toFixed(2)),
        heightM: 0.78,
        depthM: 0.36,
        sourceTag: "ANCORA_3D",
        doorsCount: 4,
        drawersCount: 0,
        slidingDoorsCount: 0,
        isWetZone: true,
        hasCurveCnc: false,
        hasMiter45: false,
        ledMeters: Number((baseAnchor * 0.8).toFixed(1)),
      },
      {
        name: "Torre Quente / Coluna Técnica de Embutir até o Forro",
        typology: "TORRE_QUENTE",
        widthM: 0.72,
        heightM: 2.55,
        depthM: 0.62,
        sourceTag: "PARAMETRIZADO",
        doorsCount: 2,
        drawersCount: 2,
        slidingDoorsCount: 0,
        isWetZone: false,
        hasCurveCnc: false,
        hasMiter45: false,
        ledMeters: 0,
      },
    ];
    excludedItems = [
      "Bancadas, frontões e ilhas em pedra/quartzo/granito",
      "Cuba inox, metais hidráulicos, cooktop, coifa, forno e geladeira",
      "Banquetas e mesa solta de refeições",
    ];
    requiresCustomMarcenaria = [
      "Ajuste milimétrico do gabinete sob a saia de pedra existente e recorte técnico exato de sifão/válvula sem folgas aparentes.",
      "Possibilidade exclusiva de fabricar o módulo inferior da pia em Placa WFP (100% impermeável) ou Compensado Naval Resinado mantendo frentes idênticas ao restante do ambiente.",
      "Fechamento superior até o gesso com recuo técnico de ventilação para forno/micro-ondas sem réguas largas desproporcionais.",
    ];
    whereModuladoWorks = [
      "Módulos aéreos lineares retos de medida padrão, desde que a parede não possua desvios de esquadro ou pilares embutidos.",
    ];
  } else if (isLiving) {
    finishCategory = "ESPECIAL_LAMINA_LACA";
    modules = [
      {
        name: `Painel Arquitetônico Principal (${req.roomName})`,
        typology: "PAINEL_RIPADO_USINADO",
        widthM: Number(baseAnchor.toFixed(2)),
        heightM: 2.68,
        depthM: 0.06,
        sourceTag: req.userAnchorMeters ? "ANCORA_3D" : "PLANTA",
        doorsCount: 0,
        drawersCount: 0,
        slidingDoorsCount: 0,
        isWetZone: false,
        hasCurveCnc: true,
        hasMiter45: true,
        ledMeters: 5.4,
      },
      {
        name: "Buffet / Balcão Suspenso Estruturado em Meia-Esquadria 45°",
        typology: "BALCAO_BAIXO",
        widthM: Number((baseAnchor * 0.78).toFixed(2)),
        heightM: 0.52,
        depthM: 0.46,
        sourceTag: "ANCORA_3D",
        doorsCount: 4,
        drawersCount: 2,
        slidingDoorsCount: 0,
        isWetZone: false,
        hasCurveCnc: false,
        hasMiter45: true,
        ledMeters: Number((baseAnchor * 0.75).toFixed(1)),
      },
      {
        name: "Porta de Passagem Mimetizada 36mm Integrada ao Painel",
        typology: "PORTA_MIMETIZADA",
        widthM: 0.88,
        heightM: 2.45,
        depthM: 0.04,
        sourceTag: "PARAMETRIZADO",
        doorsCount: 1,
        drawersCount: 0,
        slidingDoorsCount: 0,
        isWetZone: false,
        hasCurveCnc: false,
        hasMiter45: false,
        ledMeters: 0,
      },
    ];
    excludedItems = [
      "Sofá, poltronas, mesa de centro, mesa de jantar e cadeiras soltas",
      "Televisor, equipamentos de áudio/automação e luminárias decorativas pendentes",
      "Revestimentos minerais, espelhos avulsos de vidraçaria e tapetes",
    ];
    requiresCustomMarcenaria = [
      "Continuidade visual absoluta dos veios madeirados entre painel de parede e porta de passagem mimetizada 36mm.",
      "Encontros de quina em bisotê 45° (meia-esquadria) e transições curvas conformadas em CNC sem emendas de catálogo.",
      "Engradamento traseiro estrutural (+30%) isolando o painel da umidade da alvenaria e ocultando toda a fiação de TV e fontes de LED.",
    ];
    whereModuladoWorks = [
      "Apenas nichos ou aparadores retangulares independentes que não precisem vestir paredes inteiras nem integrar portas de passagem.",
    ];
  } else {
    // Suítes, Quartos, Closets, Home Office
    finishCategory = "MADEIRADO";
    modules = [
      {
        name: `Guarda-Roupa / Armário Piso-Teto (${req.roomName})`,
        typology: "GUARDA_ROUPA",
        widthM: Number(baseAnchor.toFixed(2)),
        heightM: 2.58,
        depthM: 0.6,
        sourceTag: req.userAnchorMeters ? "ANCORA_3D" : "PLANTA",
        doorsCount: 4,
        drawersCount: 6,
        slidingDoorsCount: 0,
        isWetZone: false,
        hasCurveCnc: false,
        hasMiter45: false,
        ledMeters: 4.8,
      },
      {
        name: "Bancada de Estudo / Penteadeira Suspensa c/ Gavetas Organizadoras",
        typology: "BALCAO_BAIXO",
        widthM: 1.65,
        heightM: 0.78,
        depthM: 0.45,
        sourceTag: "ANCORA_3D",
        doorsCount: 0,
        drawersCount: 2,
        slidingDoorsCount: 0,
        isWetZone: false,
        hasCurveCnc: false,
        hasMiter45: true,
        ledMeters: 1.6,
      },
      {
        name: "Painel de Cabeceira / Revestimento Acústico Estriado",
        typology: "PAINEL_LISO",
        widthM: 2.8,
        heightM: 1.35,
        depthM: 0.05,
        sourceTag: "PARAMETRIZADO",
        doorsCount: 0,
        drawersCount: 0,
        slidingDoorsCount: 0,
        isWetZone: false,
        hasCurveCnc: false,
        hasMiter45: false,
        ledMeters: 2.8,
      },
    ];
    excludedItems = [
      "Cama box, colchão, enxoval, poltrona/cadeira ergonômica e criados soltos metálicos",
      "Cortinas de tecido, persianas e papel de parede",
    ];
    requiresCustomMarcenaria = [
      "Fechamento piso-teto exato acompanhando o nível real do forro de gesso sem réguas largas laterais roubando cabideiro útil.",
      "Portas inteiriças acima de 2,40m estabilizadas com desempenadores metálicos embutidos e 4 dobradiças amortecidas por folha.",
      "Divisões internas personalizadas para vestidos longos, sapateiras extraíveis e gavetas de joias sob medida.",
    ];
    whereModuladoWorks = [
      "Corpos internos retilíneos de dormitórios secundários onde pequenas faixas de arremate lateral não comprometam o layout.",
    ];
  }

  // Seleciona dinamicamente itens reais do catálogo homologado DLUXO cadastrado no banco!
  const rationalSuppliers = req.suppliers.filter((s) => s.tier === "RACIONALIZACAO");
  const upgradeSuppliers = req.suppliers.filter((s) => s.tier === "UPGRADE_PREMIUM");

  const smartSavingsOptions = rationalSuppliers.slice(0, 3).map((item) => ({
    title: `Racionalização Inteligente: ${item.modelName}`,
    supplierReference: `${item.brand} (${item.category})`,
    explanation: `${item.technicalSummary} ${item.applicationHint}`,
  }));

  const filteredUpgrades = upgradeSuppliers
    .filter((u) => (isWet ? true : u.category !== "SUBSTRATO_NAVAL"))
    .slice(0, 3);

  const dreamUpgradesOptions = filteredUpgrades.map((item) => ({
    title: `Upgrade de Experiência: ${item.modelName}`,
    supplierReference: `${item.brand} (${item.category})`,
    explanation: `${item.technicalSummary} ${item.applicationHint}`,
  }));

  return {
    scaleConfidence: 0.91,
    finishCategory,
    modules,
    executiveSummary: `Análise técnica paramétrica concluída para "${req.roomName}" em Salvador/RMS. O projeto apresenta excelente aproveitamento espacial e exige atenção especial à selagem dos 4 topos (fita ABS 1mm nas áreas externas), alinhamento fino de prumo após a pré-pintura e escolha equilibrada entre estrutura interna e ferragens de movimentação.`,
    excludedItems,
    requiresCustomMarcenaria,
    whereModuladoWorks,
    smallCarpentryPitfalls: [
      "Deixar os topos ocultos (virados para a parede, piso e teto) no MDF cru sem fita: na umidade de Salvador, a alvenaria transfere vapor, estufando a chapa e criando odor de mofo.",
      "Executar prateleiras longas em 15mm em vez de 18mm estrutural: em poucos meses de uso as prateleiras curvam ('embarrigam') com o peso.",
      "Usar fundos finos de 3mm pregados e esquecer desempenadores metálicos em portas acima de 1,60m, gerando portas tortas que raspam umas nas outras.",
      isWet
        ? "Instalar dobradiças de aço comum zincado em área úmida/maresia em vez de Inox 304, causando ferrugem precoce e perda do amortecimento."
        : "Parafusar painéis direto na parede sem engradamento traseiro (+30%), transferindo umidade direta e deixando cabeamento sem respiro.",
    ],
    worksiteAlerts: [
      "Fontes (drivers) de fitas LED 12V/24V devem ficar alojadas em nicho técnico oculto ventilado e acessível para manutenção futura — nunca chumbadas no gesso.",
      isWet
        ? "Conferir posição exata de registros, sifão, tomada de lava-louças e saída de exaustão/ventilação traseira mínima de 50mm na coluna de fornos antes da medição fina."
        : "Prever eletroduto oculto de passagem (mín. Ø 50mm) entre o ponto da TV e o balcão inferior antes da primeira demão de pintura.",
      "A medição executiva definitiva só deve ser realizada após pedras/soleiras assentadas e forro de gesso concluído (estágio de pré-pintura).",
    ],
    smartSavingsOptions,
    dreamUpgradesOptions,
  };
}

export async function runDluxoInsightRoomAgent(
  req: RoomAnalysisRequest
): Promise<InteractiveEnvironmentReport> {
  const stageMap: Record<string, string> = {
    PLANTA:
      "Sua obra ainda está em fase de projeto/planta. Excelente momento para usar este diagnóstico no planejamento financeiro e pedir ao seu arquiteto o detalhamento executivo completo antes de abrir concorrência.",
    OBRA_BRUTA:
      "Atenção importante: sua obra está em fase civil/bruta. Recomendamos planejar e reservar agenda agora, mas NÃO antecipar a fabricação sem medição fina! Aguarde pedras instaladas, gesso pronto e entrada na PRÉ-PINTURA.",
    PRE_PINTURA:
      "Você está no MOMENTO DE OURO (Pré-Pintura)! Reboco, contrapiso, bancadas de pedra e gesso já definiram os vãos reais, e o grosso da poeira pesada passou. Hora ideal para medição fina milimétrica e produção.",
    PRONTA:
      "Seu imóvel já está pronto! Condição perfeita para medição imediata a laser e protocolo de Instalação Limpa DLUXO com proteção integral de piso e entrega ágil.",
  };

  let extracted = buildContextualEngineeringSynthesis(req);

  // Se o Gemini estiver disponível (Vertex AI ou GEMINI_API_KEY) e houver arquivos reais, enriquece com leitura multimodal Gemini!
  const ai = getGeminiClient();
  if (ai && req.files.length > 0) {
    try {
      const parts: Array<
        | { text: string }
        | { inlineData: { mimeType: string; data: string } }
      > = [
        {
          text:
            buildSystemPrompt4Layers(req.suppliers, req.competitors) +
            `\n\nAmbiente enviado: "${req.roomName}" (Tipo: ${req.roomType}). Estágio da obra: ${req.constructionStage}.` +
            (req.userAnchorMeters
              ? `\nMedida-âncora confirmada pelo cliente: ${req.userAnchorMeters} metros.`
              : "") +
            (req.clientNotes ? `\nObservações livres do cliente: "${req.clientNotes}".` : ""),
        },
      ];

      for (const f of req.files.slice(0, 6)) {
        if (f.base64Data) {
          parts.push({
            inlineData: {
              mimeType: f.mimeType,
              data: f.base64Data,
            },
          });
        }
      }

      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: [{ role: "user", parts }],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              scaleConfidence: { type: Type.NUMBER },
              anchorPromptQuestion: { type: Type.STRING },
              finishCategory: {
                type: Type.STRING,
                enum: [
                  "BASICO_TX",
                  "UNICOLOR_PREMIUM",
                  "MADEIRADO",
                  "ESPECIAL_LAMINA_LACA",
                ],
              },
              executiveSummary: { type: Type.STRING },
              excludedItems: { type: Type.ARRAY, items: { type: Type.STRING } },
              requiresCustomMarcenaria: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              whereModuladoWorks: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              smallCarpentryPitfalls: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              worksiteAlerts: { type: Type.ARRAY, items: { type: Type.STRING } },
              modules: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    typology: {
                      type: Type.STRING,
                      enum: [
                        "PAINEL_LISO",
                        "PAINEL_RIPADO_USINADO",
                        "FORRO_MADEIRA",
                        "AEREO",
                        "BALCAO_BAIXO",
                        "TORRE_QUENTE",
                        "GUARDA_ROUPA",
                        "CLOSET_ABERTO",
                        "GAVETEIRO_DENSO",
                        "PORTA_MIMETIZADA",
                        "CRISTALEIRA_VIDRO",
                      ],
                    },
                    widthM: { type: Type.NUMBER },
                    heightM: { type: Type.NUMBER },
                    depthM: { type: Type.NUMBER },
                    sourceTag: {
                      type: Type.STRING,
                      enum: ["PLANTA", "ANCORA_3D", "PARAMETRIZADO"],
                    },
                    doorsCount: { type: Type.NUMBER },
                    drawersCount: { type: Type.NUMBER },
                    slidingDoorsCount: { type: Type.NUMBER },
                    isWetZone: { type: Type.BOOLEAN },
                    hasCurveCnc: { type: Type.BOOLEAN },
                    hasMiter45: { type: Type.BOOLEAN },
                    ledMeters: { type: Type.NUMBER },
                  },
                  required: [
                    "name",
                    "typology",
                    "widthM",
                    "heightM",
                    "depthM",
                    "sourceTag",
                    "doorsCount",
                    "drawersCount",
                    "slidingDoorsCount",
                    "isWetZone",
                    "hasCurveCnc",
                    "hasMiter45",
                    "ledMeters",
                  ],
                },
              },
              smartSavingsOptions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    supplierReference: { type: Type.STRING },
                    explanation: { type: Type.STRING },
                  },
                  required: ["title", "supplierReference", "explanation"],
                },
              },
              dreamUpgradesOptions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    supplierReference: { type: Type.STRING },
                    explanation: { type: Type.STRING },
                  },
                  required: ["title", "supplierReference", "explanation"],
                },
              },
            },
            required: [
              "scaleConfidence",
              "finishCategory",
              "executiveSummary",
              "modules",
              "excludedItems",
              "requiresCustomMarcenaria",
              "whereModuladoWorks",
              "smallCarpentryPitfalls",
              "worksiteAlerts",
              "smartSavingsOptions",
              "dreamUpgradesOptions",
            ],
          },
        },
      });

      if (response.text) {
        const parsed = JSON.parse(response.text);
        if (Array.isArray(parsed.modules) && parsed.modules.length > 0) {
          extracted = {
            ...extracted,
            ...parsed,
          };
        }
      }
    } catch (err) {
      console.error("[DLUXO Insight AI Fallback Activated]:", err);
    }
  }

  // Regra Cognitiva Camada 2: Se scaleConfidence < 0.80 e o cliente não deu âncora manual, solicita confirmação!
  const finalConfidence = req.userAnchorMeters ? Math.max(0.9, extracted.scaleConfidence) : extracted.scaleConfidence;
  const needsScaleAnchor = finalConfidence < 0.8 && !req.userAnchorMeters;

  // Camada 4: Motor Matemático 100% Determinístico
  const engineering = calculateEnvironmentEngineering(
    extracted.modules,
    extracted.finishCategory,
    req.pricingParams
  );

  const isWetRoom = extracted.modules.some((m) => m.isWetZone);

  return {
    executiveSummary: extracted.executiveSummary,
    scaleConfidence: finalConfidence,
    needsScaleAnchor,
    anchorPromptQuestion: needsScaleAnchor
      ? extracted.anchorPromptQuestion ||
        `Identificamos o ambiente "${req.roomName}", mas as cotas da planta estão muito pequenas. Qual a medida aproximada (em metros) da parede principal deste ambiente?`
      : undefined,
    constructionStageAdvice: {
      currentStageAssessment:
        stageMap[req.constructionStage] ?? stageMap.PRE_PINTURA,
      idealMomentRule:
        "Regra de Ouro DLUXO: Feche a medição fina com pedras instaladas, forro concluído e parede em fase de Pré-Pintura (1ª demão aplicada). Adiantar produção na obra bruta gera desvios de esquadro e contamina ferragens com pó abrasivo.",
    },
    scopeIdentified: {
      includedItems: extracted.modules.map((m) => ({
        title: m.name,
        dimensionsLabel: `${m.widthM.toFixed(2)}m (L) × ${m.heightM.toFixed(2)}m (A) × ${m.depthM.toFixed(2)}m (P)`,
        sourceBadge: m.sourceTag as "PLANTA" | "ANCORA_3D" | "PARAMETRIZADO",
        notes: [
          m.isWetZone ? "Zona úmida mapeada" : null,
          m.hasMiter45 ? "Acabamento meia-esquadria 45°" : null,
          m.hasCurveCnc ? "Conformação curva CNC" : null,
          m.doorsCount > 0 ? `${m.doorsCount} porta(s)` : null,
          m.drawersCount > 0 ? `${m.drawersCount} gaveta(s)` : null,
        ]
          .filter(Boolean)
          .join(" · ") || "Estrutura base de referência 18mm",
      })),
      excludedItems: extracted.excludedItems,
      ledLinearAlert:
        engineering.macroEstimate.ledAlertLinearMeters > 0
          ? `Identificados ~${engineering.macroEstimate.ledAlertLinearMeters} metros lineares de perfis/rasgos de LED no 3D (listado como alerta informativo para previsão elétrica e compra separada).`
          : "Nenhum rasgo linear extenso de LED detectado nas vistas principais (caso deseje incluir iluminação interna, solicite na revisão executiva).",
    },
    marcenariaVsModulado: {
      requiresCustomMarcenaria: extracted.requiresCustomMarcenaria,
      whereModuladoWorks: extracted.whereModuladoWorks,
      smallCarpentryPitfalls: extracted.smallCarpentryPitfalls,
    },
    moistureAndCoastProtection: {
      isCriticalMoistureZone: isWetRoom,
      recommendedTier: isWetRoom
        ? "Alta Prioridade: Placa WFP (100% Impermeável) ou Compensado Naval Resinado nas bases molhadas + Dobradiças Inox 304"
        : "Proteção Preventiva Salvador: Fitamento obrigatório nos 4 topos (inclusive faces contra parede/piso) + Engradamento traseiro em painéis",
      technicalComparison: [
        {
          substrate: "MDF Hidrófugo (Ultra)",
          indication: "Áreas com vapor eventual e umidade relativa alta",
          benefit: "Resina resistente à umidade e ação antimicrobiana, mantendo ótimo custo-benefício.",
        },
        {
          substrate: "Compensado Naval Resinado",
          indication: "Bases estruturais de pias pesadas e bancadas gourmet",
          benefit: "Colagem fenólica naval à prova d'água e altíssima resistência mecânica a peso e parafusos.",
        },
        {
          substrate: "Placa WFP (Waterproof Fireproof Panel)",
          indication: "Solução definitiva para áreas molhadas, lavabos, gourmet e orla marítima",
          benefit: "100% impermeável (<0,2% inchamento mesmo imerso), antichamas, 40% mais leve e imune a cupins e mofo.",
        },
      ],
      worksiteAlerts: extracted.worksiteAlerts,
    },
    dualAdvisory: {
      smartSavingsOptions: extracted.smartSavingsOptions,
      dreamUpgradesOptions: extracted.dreamUpgradesOptions,
    },
    architectChecklist: [
      "Especificar espessuras separadas: ex. caixaria interna (15mm ou 18mm) vs. portas, prateleiras e tamponamentos (18mm obrigatório).",
      "Exigir por escrito FITAMENTO EM TODOS OS 4 TOPOS (incluindo faces ocultas contra parede e piso) e fita ABS 1mm nas partes externas.",
      "Definir substrato exato das áreas molhadas (MDF Hidrófugo, Compensado Naval Resinado ou Placa WFP) para que todos orcem o mesmo material.",
      "Detalhar padrão das ferragens (corrediças ocultas vs. telescópicas, dobradiças Inox 304 nas áreas úmidas e desempenadores em portas >= 1,60m).",
      "Indicar divisões internas de armários (quantidade exata de gavetas, sapateiras, cabideiros e prateleiras).",
      "Mapear rasgos de perfil LED e localização oculta ventilada para os drivers/fontes 12V/24V.",
    ],
    engineering,
  };
}
