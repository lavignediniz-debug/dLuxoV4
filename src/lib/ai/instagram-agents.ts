import { Type } from "@google/genai";
import { GEMINI_MODEL, getGeminiClient } from "@/lib/ai/gemini-client";

export interface CurrentAuditFinding {
  field: string;
  currentValue: string;
  issue: string;
  recommendedSignature: string;
}

export interface TaggedRescueOpportunity {
  architectHandle: string;
  projectTitle: string;
  postUrl: string;
  statusType: "AGUARDANDO_AUTORIZACAO_ARQUITETO" | "COLLAB_PENDENTE_ACEITE" | "BENCHMARK_12X";
  readyWhatsappMessage: string;
}

export interface HighlightArchitectureItem {
  order: number;
  title: string;
  coverPngUrl: string;
  coverConcept: string;
  storiesSequence: string[];
}

export interface InstagramProfileBlueprint {
  handleSuggestion: string;
  newDisplayNameSeo: string;
  fallbackShortDisplayName: string;
  bioLines: string[];
  linkInBioLabel: string;
  auditFindings: CurrentAuditFinding[];
  pinnedPostsStrategy: string[];
  taggedOpportunities: TaggedRescueOpportunity[];
  highlightsArchitecture: HighlightArchitectureItem[];
  weeklyScheduleRule: Array<{
    daySlot: "SEGUNDA_REEL_COLLAB" | "QUARTA_CARROSSEL_TECNICO" | "SEXTA_REEL_BASTIDOR";
    label: string;
    objective: string;
  }>;
}

export interface GeneratedPostIdea {
  daySlot: "SEGUNDA_REEL_COLLAB" | "QUARTA_CARROSSEL_TECNICO" | "SEXTA_REEL_BASTIDOR";
  pillar: string;
  format: "REELS" | "CARROSSEL";
  title: string;
  hook: string;
  caption: string;
  visualBriefing: string;
  ctaTarget: string;
  isThirdPartyTagged: boolean;
  collabArchitect?: string;
}

export function getInstagramProfileBlueprintSignature(
  handle: string
): InstagramProfileBlueprint {
  return {
    handleSuggestion: handle || "@dluxomoveisplanejados",
    newDisplayNameSeo: "DLUXO | Marcenaria Alto Padrão Salvador",
    fallbackShortDisplayName: "DLUXO • Marcenaria Salvador",
    // Entrega 1: 4 linhas contínuas sem pular linha vazia (zero truncamento '...mais' no celular!)
    bioLines: [
      "Marcenaria arquitetônica para projetos assinados.",
      "Lâminas Naturais • Laca • Metalon",
      "Blindagem WFP • Ferragens Blum",
      "↓ Diagnóstico de projeto e portfólio",
    ],
    linkInBioLabel: "dluxoplanejados.com.br/concierge",
    auditFindings: [
      {
        field: "Entrega 1 · Nome SEO & Bio",
        currentValue: "𝙳𝙻𝚄𝚇𝙾 𝙼𝙾𝚅𝙴𝙸𝚂 𝙿𝙻𝙰𝙽𝙴𝙹𝙰𝙳𝙾𝚂 + typo '👇🏻l'",
        issue: "Fonte Unicode impede descoberta na busca por 'Marcenaria Alto Padrão Salvador' e a bio atual comoditiza a marca.",
        recommendedSignature:
          "Nome limpo com 'Salvador' + Bio Editorial DLUXO Signature em 4 linhas contínuas (sem esconder o CTA atrás do '...mais').",
      },
      {
        field: "Entrega 2 · Ordem & Capas dos Destaques",
        currentValue: "comercial · Venda · stories · MONTAGEM · DICAS · Casa conceito 23 · Empreendimentos · PROJETOS",
        issue: "'Casa conceito 23' (6º) e 'PROJETOS' (8º fora da tela) escondidos atrás de 'stories' e 'Venda'.",
        recommendedSignature:
          "Arquivar 'stories' e 'Venda' e subir os 6 Destaques nobres (CASAS CONCEITO, OBRAS ASSINADAS, ARQUITETOS, ACABAMENTOS, PRECISÃO, DIAGNÓSTICO) com capas padronizadas.",
      },
      {
        field: "Entrega 3 · Os 3 Posts Fixados",
        currentValue: "Apenas 1 vídeo antigo fixado (CgklnS7pMTg)",
        issue: "Não apresenta de cara sua autoridade com grandes arquitetos nem sua engenharia.",
        recommendedSignature:
          "Fixar: (1) Living Lâmina Natural @rogeriomenezes, (2) Engenharia Interna Blum + WFP, (3) Reel Convite Diagnóstico /concierge.",
      },
      {
        field: "Entrega 4 · Link da Bio (/concierge)",
        currentValue: "contate.me/dluxoplanejados",
        issue: "Sem domínio próprio e sem rastreamento de origem dos leads.",
        recommendedSignature:
          "dluxoplanejados.com.br/concierge com 4 botões enxutos e CRM de Origem integrado.",
      },
    ],
    pinnedPostsStrategy: [
      "Fixado 1 (Obra Assinada): Living em Lâmina Natural com @rogeriomenezes (https://www.instagram.com/dluxomoveisplanejados/p/Dd_1VFKhBH_/ — 72 curtidas).",
      "Fixado 2 (Engenharia & Precisão): Gavetões internos Blum e acabamento fino (https://www.instagram.com/dluxomoveisplanejados/p/DfzzW0lBwjl/).",
      "Fixado 3 (Alcance & Descoberta): 1º Reel Collab da nova fase Editorial DLUXO Signature direcionando para /concierge.",
    ],
    taggedOpportunities: [
      {
        architectHandle: "@leelaarquitetura",
        projectTitle: "Apê Curi no Itaigara (Living, Suíte Master & Office — fotos @gabriela.daltro)",
        postUrl: "https://www.instagram.com/leelaarquitetura/p/DPM0YxACv3X/",
        statusType: "AGUARDANDO_AUTORIZACAO_ARQUITETO",
        readyWhatsappMessage:
          "Olá equipe Leela Arquitetura! Admiramos demais o resultado fotográfico do Apê Curi no Itaigara onde fomos marcados. Gostaríamos de pedir a autorização de vocês para publicarmos um Reel/Collab creditando o escritório e a fotógrafa na segunda-feira — vocês autorizam e topam aceitar o convite Collab?",
      },
      {
        architectHandle: "@lismachado.arq",
        projectTitle: "Home Office Minimalista com Portas Invisíveis Mimetizadas",
        postUrl: "https://www.instagram.com/lismachado.arq/reel/DUjFr5AAfKr/",
        statusType: "AGUARDANDO_AUTORIZACAO_ARQUITETO",
        readyWhatsappMessage:
          "Olá Lis! Seu Reel sobre o Home Office com portas invisíveis ficou extraordinário. Com sua autorização prévia, adoraríamos compartilhar em Collab na nossa vitrine Editorial DLUXO Signature valorizando a autoria do seu escritório — podemos alinhar dia e horário?",
      },
      {
        architectHandle: "@marianalmeida.arq",
        projectTitle: "Composição Laca Azul Suave + Nicho Amadeirado",
        postUrl: "https://www.instagram.com/dluxomoveisplanejados/p/DdKPrHCBuIN/",
        statusType: "COLLAB_PENDENTE_ACEITE",
        readyWhatsappMessage:
          "Olá Mariana! Tudo bem? Enviamos o convite de Collab no registro da marcenaria em laca azul suave do seu projeto — quando puder aprovar nas solicitações do Direct, ele passa a somar alcance nos dois perfis!",
      },
    ],
    highlightsArchitecture: [
      {
        order: 1,
        title: "CASAS CONCEITO",
        coverPngUrl: "/instagram_gerados/destaques/01-casas-conceito.png",
        coverConcept: "Monograma I em bronze sobre grafite mineral",
        storiesSequence: [
          "Participação oficial da DLUXO na Mostra Casas Conceito em Salvador",
          "Áreas comuns Triple A executadas no Sublime Horto House (Prima & Acciona)",
        ],
      },
      {
        order: 2,
        title: "OBRAS ASSINADAS",
        coverPngUrl: "/instagram_gerados/destaques/02-obras-assinadas.png",
        coverConcept: "Monograma II · Curadoria residencial de luxo",
        storiesSequence: [
          "Living em Lâmina Natural (@rogeriomenezes)",
          "Espaços Gourmet (@laisgalvaoarq, @fabianelessa1, @vr_arqinteriores)",
        ],
      },
      {
        order: 3,
        title: "ARQUITETOS",
        coverPngUrl: "/instagram_gerados/destaques/03-arquitetos.png",
        coverConcept: "Monograma III · Canal B2B para especificadores",
        storiesSequence: [
          "Fidelidade absoluta ao projeto executivo em Salvador",
          "Compatibilização técnica no Caminho das Árvores ou Google Meet",
        ],
      },
      {
        order: 4,
        title: "ACABAMENTOS",
        coverPngUrl: "/instagram_gerados/destaques/04-acabamentos.png",
        coverConcept: "Monograma IV · Lâmina, Laca, Metalon e WFP",
        storiesSequence: [
          "Paginação contínua de Lâmina Natural e pintura Laca Acetinada",
          "Placa WFP 100% impermeável e Compensado Naval Resinado",
        ],
      },
      {
        order: 5,
        title: "PRECISÃO",
        coverPngUrl: "/instagram_gerados/destaques/05-precisao.png",
        coverConcept: "Monograma V · Engenharia silenciosa e Blum",
        storiesSequence: [
          "Vedação obrigatória nos 4 topos + fita ABS 1mm contra umidade",
          "Ferragens Blum, portas mimetizadas 36mm e medição na pré-pintura",
        ],
      },
      {
        order: 6,
        title: "DIAGNÓSTICO",
        coverPngUrl: "/instagram_gerados/destaques/06-diagnostico.png",
        coverConcept: "Monograma VI · Entrada para o DLUXO Insight",
        storiesSequence: [
          "Já possui projeto arquitetônico? Conheça o diagnóstico online DLUXO Insight",
          "Toque no link da bio (/concierge) e orce um ambiente de graça",
        ],
      },
    ],
    weeklyScheduleRule: [
      {
        daySlot: "SEGUNDA_REEL_COLLAB",
        label: "Segunda-feira · Reel + Collab",
        objective: "Motor principal de alcance e descoberta junto à audiência dos arquitetos.",
      },
      {
        daySlot: "QUARTA_CARROSSEL_TECNICO",
        label: "Quarta-feira · Carrossel Técnico",
        objective: "Construção de autoridade profunda (engenharia, materiais WFP/Blum e obra).",
      },
      {
        daySlot: "SEXTA_REEL_BASTIDOR",
        label: "Sexta-feira · Reel de Bastidor",
        objective: "Confiança real mostrando processo fabril, usinagem CNC e montagem limpa.",
      },
    ],
  };
}

export async function generateReelsFirstPostIdea(
  daySlot: "SEGUNDA_REEL_COLLAB" | "QUARTA_CARROSSEL_TECNICO" | "SEXTA_REEL_BASTIDOR",
  topicFocus: string,
  supplierHighlights: string[],
  collabArchitect?: string
): Promise<GeneratedPostIdea> {
  const isCarousel = daySlot === "QUARTA_CARROSSEL_TECNICO";
  const format: "REELS" | "CARROSSEL" = isCarousel ? "CARROSSEL" : "REELS";
  const isTaggedCollab = daySlot === "SEGUNDA_REEL_COLLAB" && Boolean(collabArchitect);

  const ai = getGeminiClient();
  if (ai) {
    try {
      const res = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: [
          {
            role: "user",
            parts: [
              {
                text: `Você é o Diretor Editorial do Sistema Visual DLUXO Signature (@dluxomoveisplanejados — Salvador-BA).
Crie uma pauta para o slot "${daySlot}" no formato obrigatório "${format}" sobre: "${topicFocus}".
${collabArchitect ? `Arquiteto parceiro em Collab: ${collabArchitect}.` : ""}
Regras: zero clichês ("unindo beleza e funcionalidade"), tom sóbrio de alta arquitetura, mencionando engenharia real (${supplierHighlights.slice(0, 3).join(", ")}) e CTA para o link da bio (/concierge).`,
              },
            ],
          },
        ],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              pillar: { type: Type.STRING },
              title: { type: Type.STRING },
              hook: { type: Type.STRING },
              caption: { type: Type.STRING },
              visualBriefing: { type: Type.STRING },
              ctaTarget: { type: Type.STRING },
            },
            required: ["pillar", "title", "hook", "caption", "visualBriefing", "ctaTarget"],
          },
        },
      });
      if (res.text) {
        const parsed = JSON.parse(res.text);
        return {
          daySlot,
          format,
          pillar: parsed.pillar,
          title: parsed.title,
          hook: parsed.hook,
          caption: parsed.caption,
          visualBriefing: parsed.visualBriefing,
          ctaTarget: parsed.ctaTarget,
          isThirdPartyTagged: isTaggedCollab,
          collabArchitect,
        };
      }
    } catch (err) {
      console.error("[Reels-First Generator Fallback]:", err);
    }
  }

  if (daySlot === "SEGUNDA_REEL_COLLAB") {
    return {
      daySlot,
      format: "REELS",
      pillar: "OBRAS_ASSINADAS",
      title: `Reel Collab: ${topicFocus}`,
      hook: "Quando o desenho autoral encontra execução milimétrica sob medida em Salvador.",
      caption: `${topicFocus}.\n\nCada encontro de superfície, alinhamento de veio e ferragem oculta foi executado pela DLUXO respeitando integralmente o projeto assinado${
        collabArchitect ? ` por ${collabArchitect}` : ""
      }.\n\nTem projeto arquitetônico pronto ou é especificador em Salvador? Toque no link da nossa bio (/concierge).`,
      visualBriefing:
        "Reel vertical 9:16 (12 a 18s): Corte 1 (0–2s) plano aberto em movimento suave; Corte 2 (3–8s) close em câmera lenta no encontro de marcenaria/usinagem; Corte 3 (9–15s) abertura silenciosa da ferragem.",
      ctaTarget: "CONCIERGE_BIO",
      isThirdPartyTagged: isTaggedCollab,
      collabArchitect,
    };
  }

  if (daySlot === "SEXTA_REEL_BASTIDOR") {
    return {
      daySlot,
      format: "REELS",
      pillar: "BASTIDORES_PRECISAO",
      title: `Bastidor DLUXO: ${topicFocus}`,
      hook: "O que ninguém mostra antes do móvel chegar pronto ao seu apartamento.",
      caption: `Processo real gera confiança real.\n\nNos bastidores de hoje: ${topicFocus} — garantindo vedação nos 4 topos, fita ABS 1mm e instalação limpa na fase de pré-pintura.\n\nConheça nosso portfólio e inicie o diagnóstico do seu projeto pelo link na bio.`,
      visualBriefing:
        "Reel autêntico de fábrica/obra (15 a 22s): áudio ambiente limpo ou trilha instrumental minimalista mostrando usinagem CNC, conferência a laser e pré-montagem.",
      ctaTarget: "CONCIERGE_BIO",
      isThirdPartyTagged: false,
    };
  }

  return {
    daySlot,
    format: "CARROSSEL",
    pillar: "ENGENHARIA_TECNICA",
    title: `Editorial Técnico: ${topicFocus}`,
    hook: `O detalhe construtivo sobre ${topicFocus.toLowerCase()} que protege seu investimento por décadas em Salvador.`,
    caption: `Alta marcenaria se comprova na especificação.\n\nAnalisamos hoje ${topicFocus} dentro do Sistema Construtivo DLUXO (${supplierHighlights.slice(0, 3).join(", ")}).\n\nJá tem a planta cotada com o detalhamento da marcenaria? Acesse o diagnóstico do seu projeto pelo link da bio.`,
    visualBriefing:
      "Carrossel 4 lâminas 1080x1350px no padrão Editorial DLUXO Signature: Lâmina 1 foto limpa de impacto; Lâmina 2 comparativo técnico; Lâmina 3 onde aplicar em Salvador; Lâmina 4 chamada sóbria para a bio.",
    ctaTarget: "CONCIERGE_BIO",
    isThirdPartyTagged: false,
  };
}
