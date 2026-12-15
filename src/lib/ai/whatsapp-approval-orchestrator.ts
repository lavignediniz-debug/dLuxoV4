import { GoogleGenAI, Type } from "@google/genai";
import { prisma } from "@/lib/prisma";

export interface PublishGovernanceCheck {
  allowed: boolean;
  reason?: string;
}

/**
 * Trava Dupla de Governança:
 * 1) Se isThirdPartyTagged === true, EXIGE architectApproved === true antes de qualquer agendamento.
 * 2) Para TODOS os posts, EXIGE approvedByLeo === true antes de ir para SCHEDULED / PUBLISHED.
 */
export function verifyPostPublishGovernance(post: {
  isThirdPartyTagged: boolean;
  collabArchitect?: string | null;
  architectApproved: boolean;
  approvedByLeo: boolean;
}): PublishGovernanceCheck {
  if (post.isThirdPartyTagged && !post.architectApproved) {
    return {
      allowed: false,
      reason: `Bloqueado pela governança B2B: conteúdo marcado de terceiro (${
        post.collabArchitect || "Arquiteto Parceiro"
      }) exige autorização prévia explícita do arquiteto (ARCHITECT_APPROVED) antes de agendar.`,
    };
  }

  if (!post.approvedByLeo) {
    return {
      allowed: false,
      reason:
        "Bloqueado pela trava de segurança: nenhum conteúdo pode ser agendado ou publicado sem aprovação explícita do Léo (APPROVED_BY_LEO).",
    };
  }

  return { allowed: true };
}

export interface LeoWhatsappDecisionResult {
  decision: "APPROVE" | "REQUEST_EDIT" | "HOLD";
  confidence: number;
  updatedCaption?: string;
  summaryMessageToLeo: string;
}

export async function processLeoWhatsappFeedback(
  postId: string,
  leoMessage: string
): Promise<LeoWhatsappDecisionResult> {
  const post = await prisma.instagramPostPlan.findUnique({
    where: { id: postId },
  });
  if (!post) {
    throw new Error("Pauta não encontrada no banco de dados.");
  }

  if (post.isThirdPartyTagged && !post.architectApproved) {
    return {
      decision: "HOLD",
      confidence: 1.0,
      summaryMessageToLeo: `Atenção Léo: antes de agendar "${post.title}", ainda aguardamos o OK de autorização Collab do escritório ${post.collabArchitect}.`,
    };
  }

  let decision: "APPROVE" | "REQUEST_EDIT" | "HOLD" = "HOLD";
  let confidence = 0.9;
  let updatedCaption = post.caption;

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (apiKey) {
    try {
      const ai = new GoogleGenAI({ apiKey });
      const res = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: [
          {
            role: "user",
            parts: [
              {
                text: `Analise semanticamente a resposta enviada pelo diretor Léo via WhatsApp sobre o post "${post.title}".
Legenda atual:
"""
${post.caption}
"""
Mensagem do Léo: "${leoMessage}"

Se ele aprovou claramente, retorne decision="APPROVE".
Se ele pediu qualquer alteração ou melhoria, retorne decision="REQUEST_EDIT" e entregue a nova legenda ajustada em updatedCaption (mantendo o padrão Editorial DLUXO Signature sem clichês).`,
              },
            ],
          },
        ],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              decision: {
                type: Type.STRING,
                enum: ["APPROVE", "REQUEST_EDIT", "HOLD"],
              },
              confidence: { type: Type.NUMBER },
              updatedCaption: { type: Type.STRING },
            },
            required: ["decision", "confidence", "updatedCaption"],
          },
        },
      });
      if (res.text) {
        const parsed = JSON.parse(res.text);
        decision = parsed.decision;
        confidence = parsed.confidence;
        updatedCaption = parsed.updatedCaption || post.caption;
      }
    } catch (err) {
      console.error("[WhatsApp Orchestrator AI Fallback]:", err);
    }
  } else {
    const norm = leoMessage
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
    const hasEditIntent =
      norm.includes("troca") ||
      norm.includes("muda") ||
      norm.includes("ajusta") ||
      norm.includes("inclui") ||
      norm.includes("tira") ||
      norm.includes("melhora") ||
      norm.includes("destaca");
    const hasApproveIntent =
      !hasEditIntent &&
      (norm.includes("aprov") ||
        norm.includes("ok") ||
        norm.includes("pode postar") ||
        norm.includes("pode publicar") ||
        norm.includes("perfeito") ||
        norm.includes("liberado"));

    if (hasEditIntent) {
      decision = "REQUEST_EDIT";
      updatedCaption = `${post.caption}\n\n[Nota Técnica Ajustada: ${leoMessage.trim()}]`;
    } else if (hasApproveIntent) {
      decision = "APPROVE";
    }
  }

  if (decision === "APPROVE" && confidence >= 0.85) {
    const check = verifyPostPublishGovernance({
      isThirdPartyTagged: post.isThirdPartyTagged,
      collabArchitect: post.collabArchitect,
      architectApproved: post.architectApproved,
      approvedByLeo: true,
    });
    if (!check.allowed) {
      return {
        decision: "HOLD",
        confidence,
        summaryMessageToLeo: check.reason!,
      };
    }

    await prisma.instagramPostPlan.update({
      where: { id: post.id },
      data: {
        approvedByLeo: true,
        leoFeedbackNotes: leoMessage,
        status: "SCHEDULED",
      },
    });

    return {
      decision: "APPROVE",
      confidence,
      summaryMessageToLeo: `Confirmado! "${post.title}" recebeu status APPROVED_BY_LEO e entrou na fila oficial (${post.daySlot}).`,
    };
  }

  if (decision === "REQUEST_EDIT") {
    await prisma.instagramPostPlan.update({
      where: { id: post.id },
      data: {
        caption: updatedCaption,
        approvedByLeo: false,
        leoFeedbackNotes: leoMessage,
        status: "AWAITING_LEO_WHATSAPP",
      },
    });

    return {
      decision: "REQUEST_EDIT",
      confidence,
      updatedCaption,
      summaryMessageToLeo: `Ajuste aplicado em "${post.title}"! Confira a nova prévia atualizada e responda quando estiver pronto para aprovar.`,
    };
  }

  return {
    decision: "HOLD",
    confidence,
    summaryMessageToLeo:
      "Mantido em revisão (nenhuma publicação realizada). Responda com o ajuste desejado ou confirme a aprovação.",
  };
}
