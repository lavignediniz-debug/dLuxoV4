import { Type } from "@google/genai";
import { GEMINI_MODEL, getGeminiClient } from "@/lib/ai/gemini-client";

/**
 * Agente roteirista de Reels da dLuxo.
 * Escreve o roteiro cena a cena (até 8 s cada, o tamanho de um clipe do Google Flow / Veo),
 * com a fala, o texto na tela e o prompt pronto para colar no Flow.
 * O histórico (roteiros anteriores) entra no pedido para não repetir tema nem gancho.
 */

export type EstiloRoteiro = "AVATAR_VANESSA" | "OBRA_SEM_PESSOA" | "BASTIDORES";

export interface CenaRoteiro {
  numero: number;
  duracaoSegundos: number;
  enquadramento: string;
  fala: string;
  textoNaTela: string;
  promptFlow: string;
}

export interface RoteiroReel {
  titulo: string;
  pilar: string;
  gancho: string;
  estilo: EstiloRoteiro;
  cenas: CenaRoteiro[];
  legenda: string;
  observacoes: string;
}

export const MARCADOR_ROTEIRO = "ROTEIRO_REEL_V1:";

export function lerRoteiroSalvo(visualBriefing: string): RoteiroReel | null {
  if (!visualBriefing.startsWith(MARCADOR_ROTEIRO)) return null;
  try {
    return JSON.parse(visualBriefing.slice(MARCADOR_ROTEIRO.length)) as RoteiroReel;
  } catch {
    return null;
  }
}

export function salvarRoteiro(r: RoteiroReel) {
  return MARCADOR_ROTEIRO + JSON.stringify(r);
}

const PADRAO_DLUXO = `Você é o roteirista de Reels da dLuxo (@dluxomoveisplanejados), marcenaria sob medida em Salvador-BA.

PADRÃO DA MARCA
- Visual de ateliê: luz natural suave, tons linho, grafite e madeira freijó, câmera calma, nada de efeitos chamativos, sem neon, sem brilho exagerado.
- Materiais reais da dLuxo: MDF com laca, lâmina natural de madeira, metalon, ferragens com amortecimento, iluminação em LED embutida.
- Tom: sóbrio, próximo e elegante. Português do Brasil, linguagem falada de Salvador sem gírias forçadas. Nada de clichês ("sonho realizado", "unindo beleza e funcionalidade", "transformando ambientes").
- Ideia central, sempre presente de forma sutil e encantadora: dá para descobrir quanto custa o seu planejado em minutos, grátis e sem falar com vendedor, pelo link da bio. Basta enviar a planta cotada, com o detalhamento da marcenaria.
- Nunca prometa prazo, preço ou desconto. Não invente clientes, endereços ou marcas.

FORMATO
- Reel vertical 9:16, 3 a 5 cenas, cada cena com no máximo 8 segundos (limite de um clipe do Flow). Total entre 15 e 35 segundos.
- A cena 1 é o gancho: precisa prender nos 2 primeiros segundos.
- A última cena fecha com o convite ao orçamento grátis pelo link da bio.
- Fala de cada cena curta o bastante para caber no tempo (cerca de 2,5 palavras por segundo).
- textoNaTela: legenda curta que aparece no vídeo (até 6 palavras), ou vazio.
- promptFlow: em inglês (o Flow entende melhor), descrevendo cena, câmera, luz, ambiente e ação, em formato vertical 9:16. Se houver fala, coloque a fala em português entre aspas, indicando quem fala.

ESTILOS
- AVATAR_VANESSA: a Vanessa, consultora da dLuxo, fala para a câmera em ambientes planejados. No promptFlow, descreva-a sempre igual: "Vanessa (use the Vanessa reference image ingredient)", mulher brasileira, roupa social clara e discreta. Ela é simpática, segura, explica como especialista.
- OBRA_SEM_PESSOA: só o ambiente e os detalhes (portas abrindo, gavetas, luz acendendo), com narração em off.
- BASTIDORES: fábrica e montagem (corte, laca, encaixe, equipe montando), com narração em off.

LEGENDA DO POST
- Primeira linha forte, 2 a 3 frases, fecho com o orçamento grátis pelo link da bio, 3 a 5 hashtags locais.
- Se o estilo usa avatar ou cenas geradas por IA, termine a legenda com a linha: "Vídeo criado com IA a partir de projetos da dLuxo."`;

export async function gerarRoteiroReel(entrada: {
  tema: string;
  estilo: EstiloRoteiro;
  historico: { titulo: string; gancho: string }[];
}): Promise<RoteiroReel & { origem: "IA" | "MODELO" }> {
  const ai = getGeminiClient();
  const historicoTexto = entrada.historico.length
    ? entrada.historico.map((h, i) => `${i + 1}. ${h.titulo} | gancho: ${h.gancho}`).join("\n")
    : "(nenhum roteiro ainda)";

  if (ai) {
    try {
      const res = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: [
          {
            role: "user",
            parts: [
              {
                text: `${PADRAO_DLUXO}

ROTEIROS JÁ FEITOS (não repita tema nem gancho):
${historicoTexto}

PEDIDO DO LÉO
Estilo: ${entrada.estilo}
Tema ou ideia (pode estar vazio, aí você escolhe um tema novo e útil para quem vai planejar móveis): "${entrada.tema}"`,
              },
            ],
          },
        ],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              titulo: { type: Type.STRING, description: "Título interno curto (até 60 caracteres)" },
              pilar: { type: Type.STRING, enum: ["OBRAS_ENTREGUES", "DETALHE_TECNICO", "BASTIDORES", "INSPIRACAO"] },
              gancho: { type: Type.STRING, description: "A frase de gancho da cena 1" },
              cenas: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    numero: { type: Type.INTEGER },
                    duracaoSegundos: { type: Type.INTEGER },
                    enquadramento: { type: Type.STRING, description: "Ex.: close na gaveta, plano médio da Vanessa" },
                    fala: { type: Type.STRING },
                    textoNaTela: { type: Type.STRING },
                    promptFlow: { type: Type.STRING },
                  },
                  required: ["numero", "duracaoSegundos", "enquadramento", "fala", "textoNaTela", "promptFlow"],
                },
              },
              legenda: { type: Type.STRING },
              observacoes: { type: Type.STRING, description: "Dicas curtas para gravar/gerar e montar (1 a 3 frases)" },
            },
            required: ["titulo", "pilar", "gancho", "cenas", "legenda", "observacoes"],
          },
        },
      });
      if (res.text) {
        const r = JSON.parse(res.text) as Omit<RoteiroReel, "estilo">;
        if (r.cenas?.length) {
          return {
            ...r,
            estilo: entrada.estilo,
            cenas: r.cenas.slice(0, 6).map((c, i) => ({
              ...c,
              numero: i + 1,
              duracaoSegundos: Math.min(8, Math.max(2, Math.round(c.duracaoSegundos || 6))),
            })),
            origem: "IA",
          };
        }
      }
    } catch (err) {
      console.error("[roteiro-reels] IA indisponível, usando modelo:", err);
    }
  }

  return { ...roteiroModelo(entrada.tema, entrada.estilo), origem: "MODELO" };
}

/** Roteiro de reserva quando a IA não responde (também usado nos testes locais). */
export function roteiroModelo(tema: string, estilo: EstiloRoteiro): RoteiroReel {
  const assunto = tema.trim() || "A gaveta que organiza a cozinha inteira";
  const quem = estilo === "AVATAR_VANESSA" ? "Vanessa (use the Vanessa reference image ingredient) says" : "Off-screen narrator says";
  const cenas: CenaRoteiro[] = [
    {
      numero: 1,
      duracaoSegundos: 6,
      enquadramento: "Close no detalhe principal",
      fala: "Repara nesse detalhe que quase ninguém pede no planejado.",
      textoNaTela: "O detalhe que faz diferença",
      promptFlow: `Vertical 9:16, soft natural daylight, warm linen and graphite tones, slow dolly-in on a custom-made cabinet detail in natural wood veneer. ${quem}: "Repara nesse detalhe que quase ninguém pede no planejado."`,
    },
    {
      numero: 2,
      duracaoSegundos: 8,
      enquadramento: "Plano médio mostrando o uso",
      fala: `${assunto}. Tudo desenhado sob medida para o seu espaço.`,
      textoNaTela: "Sob medida",
      promptFlow: `Vertical 9:16, calm handheld shot of a hand opening a soft-close drawer in a modern kitchen with lacquered cabinets, LED strip turning on. ${quem}: "${assunto}. Tudo desenhado sob medida para o seu espaço."`,
    },
    {
      numero: 3,
      duracaoSegundos: 7,
      enquadramento: "Plano aberto do ambiente",
      fala: "Quer saber quanto custa o seu? É grátis e sem falar com vendedor. Link na bio.",
      textoNaTela: "Orçamento grátis no link da bio",
      promptFlow: `Vertical 9:16, wide shot of a finished custom kitchen in Salvador, golden hour light through the window, camera slowly pulls back. ${quem}: "Quer saber quanto custa o seu? É grátis e sem falar com vendedor. Link na bio."`,
    },
  ];
  return {
    titulo: assunto.slice(0, 60),
    pilar: "DETALHE_TECNICO",
    gancho: cenas[0].fala,
    estilo,
    cenas,
    legenda: `${assunto}.\n\nCada detalhe é desenhado para o seu espaço e montado pela nossa equipe.\n\nQuer saber quanto custaria o seu? Envie a planta pelo link da bio: o orçamento sai grátis, sem falar com vendedor.\n\n#marcenariasalvador #moveisplanejadossalvador #marcenariasobmedida${
      estilo === "BASTIDORES" ? "" : "\n\nVídeo criado com IA a partir de projetos da dLuxo."
    }`,
    observacoes: "Gere cada cena no Flow em 9:16 e junte as cenas na ordem antes de subir o MP4.",
  };
}
