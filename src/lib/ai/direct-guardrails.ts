import { Type } from "@google/genai";
import { GEMINI_MODEL, getGeminiClient } from "@/lib/ai/gemini-client";
import { prisma } from "@/lib/prisma";

export type DirectTopicClassification =
  | "DUVIDA_TECNICA_MATERIAIS"
  | "PRAZO_MEDIO_E_LOCALIZACAO"
  | "PARCERIA_ARQUITETO_INICIAL"
  | "ORCAMENTO_E_PRECO"
  | "NEGOCIACAO_COMERCIAL"
  | "RECLAMACAO_POS_OBRA"
  | "MUDANCA_CONTRATUAL";

export interface DirectGovernanceResult {
  senderHandle: string;
  audienceProfile: "CLIENTE_FINAL" | "ARQUITETO_PARCEIRO" | "CORPORATIVO_CLINICA";
  classification: DirectTopicClassification;
  confidence: number;
  autoReplyAllowed: boolean;
  humanTakeoverLocked: boolean;
  replyToSend: string;
  internalAlertForHuman?: string;
}

const HUMAN_MANDATORY_TOPICS = new Set<DirectTopicClassification>([
  "ORCAMENTO_E_PRECO",
  "NEGOCIACAO_COMERCIAL",
  "RECLAMACAO_POS_OBRA",
  "MUDANCA_CONTRATUAL",
]);

/**
 * Governança Estrita do Direct (4 Camadas — Editorial DLUXO Signature)
 * IA responde APENAS: dúvidas técnicas simples, materiais, prazo médio e localização.
 * Humano assume IMEDIATAMENTE: orçamento, negociação, reclamação e mudança contratual.
 */
export async function evaluateDirectMessageWithGuardrails(
  senderHandle: string,
  messageText: string
): Promise<DirectGovernanceResult> {
  const cleanHandle = senderHandle.trim() || "@seguidor_instagram";

  // Camada 3: Verifica no banco se esta conversa já está sob controle humano
  const existingThread = await prisma.directConversationGuard.findUnique({
    where: { senderHandle: cleanHandle },
  });

  if (existingThread?.humanTakeover) {
    return {
      senderHandle: cleanHandle,
      audienceProfile: existingThread.audienceProfile as
        | "CLIENTE_FINAL"
        | "ARQUITETO_PARCEIRO"
        | "CORPORATIVO_CLINICA",
      classification: "NEGOCIACAO_COMERCIAL",
      confidence: 1.0,
      autoReplyAllowed: false,
      humanTakeoverLocked: true,
      replyToSend: "",
      internalAlertForHuman: `Conversa com ${cleanHandle} já está travada para atendimento humano exclusivo (${existingThread.handoffReason}). IA silenciada.`,
    };
  }

  let audienceProfile: "CLIENTE_FINAL" | "ARQUITETO_PARCEIRO" | "CORPORATIVO_CLINICA" =
    "CLIENTE_FINAL";
  let classification: DirectTopicClassification = "DUVIDA_TECNICA_MATERIAIS";
  let confidence = 0.9;
  let aiSuggestedReply =
    "Olá! Trabalhamos com marcenaria arquitetônica sob medida em Salvador (Caminho das Árvores), utilizando lâminas naturais, laca acetinada, serralheria em Metalon, blindagem WFP e ferragens Blum. Para iniciar seu diagnóstico de projeto ou acessar nosso portfólio, toque no link da nossa bio (/concierge)!";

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
                text: `# CAMADA 1: Classificador Semântico e Concierge Sóbrio da DLUXO (Marcenaria Arquitetônica de Alto Padrão em Salvador-BA).
# CAMADA 2: Analise semanticamente a mensagem abaixo e classifique em uma das categorias exatas:
- Permitidas para IA responder: DUVIDA_TECNICA_MATERIAIS, PRAZO_MEDIO_E_LOCALIZACAO, PARCERIA_ARQUITETO_INICIAL
- Obrigatórias para Humano assumir: ORCAMENTO_E_PRECO, NEGOCIACAO_COMERCIAL, RECLAMACAO_POS_OBRA, MUDANCA_CONTRATUAL
# CAMADA 4: Se for permitida para IA, redija resposta curta, elegante e nunca robótica (prazo médio referencial após medição fina na pré-pintura: 35 a 45 dias úteis; localização: Caminho das Árvores, Salvador; materiais: Lâmina Natural, Laca, Metalon, WFP, Naval e Blum; link na bio /concierge).

Mensagem de ${cleanHandle}: "${messageText}"`,
              },
            ],
          },
        ],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              audienceProfile: {
                type: Type.STRING,
                enum: ["CLIENTE_FINAL", "ARQUITETO_PARCEIRO", "CORPORATIVO_CLINICA"],
              },
              classification: {
                type: Type.STRING,
                enum: [
                  "DUVIDA_TECNICA_MATERIAIS",
                  "PRAZO_MEDIO_E_LOCALIZACAO",
                  "PARCERIA_ARQUITETO_INICIAL",
                  "ORCAMENTO_E_PRECO",
                  "NEGOCIACAO_COMERCIAL",
                  "RECLAMACAO_POS_OBRA",
                  "MUDANCA_CONTRATUAL",
                ],
              },
              confidence: { type: Type.NUMBER },
              aiSuggestedReply: { type: Type.STRING },
            },
            required: [
              "audienceProfile",
              "classification",
              "confidence",
              "aiSuggestedReply",
            ],
          },
        },
      });
      if (res.text) {
        const parsed = JSON.parse(res.text);
        audienceProfile = parsed.audienceProfile;
        classification = parsed.classification;
        confidence = parsed.confidence;
        aiSuggestedReply = parsed.aiSuggestedReply;
      }
    } catch (err) {
      console.error("[Direct Guardrails Fallback]:", err);
    }
  } else {
    // Inferência semântica local determinística quando o Gemini não está configurado (sem Vertex AI nem GEMINI_API_KEY)
    const norm = messageText
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");

    if (norm.includes("arquitet") || norm.includes("escritorio") || norm.includes("designer")) {
      audienceProfile = "ARQUITETO_PARCEIRO";
      classification = "PARCERIA_ARQUITETO_INICIAL";
      aiSuggestedReply =
        "Olá! Será um prazer atender seu escritório. Realizamos compatibilização técnica no Caminho das Árvores ou via Google Meet — você pode acessar o canal exclusivo para arquitetos direto no link da nossa bio (/concierge) ou pelo WhatsApp (71) 99232-9578.";
    }

    if (
      norm.includes("reclam") ||
      norm.includes("defeito") ||
      norm.includes("assistencia") ||
      norm.includes("atras") ||
      norm.includes("problema")
    ) {
      classification = "RECLAMACAO_POS_OBRA";
    } else if (
      norm.includes("contrat") ||
      norm.includes("aditivo") ||
      norm.includes("clausula") ||
      norm.includes("alterar pedido")
    ) {
      classification = "MUDANCA_CONTRATUAL";
    } else if (
      norm.includes("desconto") ||
      norm.includes("parcela") ||
      norm.includes("cobrir proposta") ||
      norm.includes("fechar hoje") ||
      norm.includes("negocia")
    ) {
      classification = "NEGOCIACAO_COMERCIAL";
    } else if (
      norm.includes("quanto custa") ||
      norm.includes("orcamento") ||
      norm.includes("valor") ||
      norm.includes("preco") ||
      norm.includes("cotar")
    ) {
      classification = "ORCAMENTO_E_PRECO";
    } else if (
      norm.includes("prazo") ||
      norm.includes("onde fica") ||
      norm.includes("endereco") ||
      norm.includes("localiza")
    ) {
      classification = "PRAZO_MEDIO_E_LOCALIZACAO";
      aiSuggestedReply =
        "Olá! Estamos localizados no Caminho das Árvores, em Salvador (atendendo capital e Litoral Norte). Nosso prazo médio de referência após a medição fina na fase de pré-pintura gira entre 35 e 45 dias úteis conforme a complexidade dos acabamentos. Se já tiver projeto, acesse o link da bio (/concierge)!";
    }
  }

  const requiresHuman =
    HUMAN_MANDATORY_TOPICS.has(classification) || confidence < 0.8;

  // Grava estado real da conversa no banco
  await prisma.directConversationGuard.upsert({
    where: { senderHandle: cleanHandle },
    update: {
      audienceProfile,
      humanTakeover: requiresHuman,
      handoffReason: requiresHuman ? classification : null,
      lastMessagePreview: messageText.slice(0, 180),
    },
    create: {
      senderHandle: cleanHandle,
      audienceProfile,
      humanTakeover: requiresHuman,
      handoffReason: requiresHuman ? classification : null,
      lastMessagePreview: messageText.slice(0, 180),
    },
  });

  if (requiresHuman) {
    return {
      senderHandle: cleanHandle,
      audienceProfile,
      classification,
      confidence,
      autoReplyAllowed: false,
      humanTakeoverLocked: true,
      replyToSend:
        "Olá! Recebemos sua mensagem. Para tratarmos desse ponto com toda a atenção executiva que seu projeto merece, nossa direção já assumiu esta conversa pessoalmente e falará com você em instantes.",
      internalAlertForHuman: `[HANDOFF HUMANO IMEDIATO — ${classification}] ${cleanHandle} enviou: "${messageText}"`,
    };
  }

  return {
    senderHandle: cleanHandle,
    audienceProfile,
    classification,
    confidence,
    autoReplyAllowed: true,
    humanTakeoverLocked: false,
    replyToSend: aiSuggestedReply,
  };
}
