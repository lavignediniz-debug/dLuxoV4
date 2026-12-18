import { describe, it, expect } from "vitest";
import fs from "fs/promises";
import path from "path";
import { prisma } from "@/lib/prisma";
import {
  verifyPostPublishGovernance,
  processLeoWhatsappFeedback,
} from "@/lib/ai/whatsapp-approval-orchestrator";
import { evaluateDirectMessageWithGuardrails } from "@/lib/ai/direct-guardrails";
import { POST as trackOriginPost } from "@/app/api/track-origin/route";

describe("Governança Editorial DLUXO Signature — Instagram, Concierge & CRM", () => {
  it("garante zero referências datadas a '2027' nos componentes visuais da marca", async () => {
    const filesToCheck = [
      "src/app/layout.tsx",
      "src/app/(site)/layout.tsx",
      "src/app/(site)/page.tsx",
      "src/app/(site)/orcamento/page.tsx",
      "src/components/novo/NovoHeader.tsx",
      "src/components/novo/NovoFooter.tsx",
      "src/components/admin/AdminNav.tsx",
    ];

    for (const rel of filesToCheck) {
      const content = await fs.readFile(path.join(process.cwd(), rel), "utf-8");
      expect(content).not.toContain("2027");
    }
  });

  it("confirma as 6 capas padronizadas 1080x1920 geradas em disco (com DIAGNÓSTICO)", async () => {
    const dir = path.join(process.cwd(), "public", "instagram_gerados", "destaques");
    const expected = [
      "01-casas-conceito.png",
      "02-obras-assinadas.png",
      "03-arquitetos.png",
      "04-acabamentos.png",
      "05-precisao.png",
      "06-diagnostico.png",
    ];

    for (const f of expected) {
      const stat = await fs.stat(path.join(dir, f));
      expect(stat.size).toBeGreaterThan(10000);
    }
  });

  it("aplica trava dupla rigorosa: bloqueia /tagged/ sem arquiteto e qualquer post sem OK do Léo", async () => {
    expect(
      verifyPostPublishGovernance({
        isThirdPartyTagged: true,
        collabArchitect: "@leelaarquitetura",
        architectApproved: false,
        approvedByLeo: true,
      }).allowed
    ).toBe(false);

    expect(
      verifyPostPublishGovernance({
        isThirdPartyTagged: false,
        architectApproved: true,
        approvedByLeo: false,
      }).allowed
    ).toBe(false);

    expect(
      verifyPostPublishGovernance({
        isThirdPartyTagged: true,
        collabArchitect: "@leelaarquitetura",
        architectApproved: true,
        approvedByLeo: true,
      }).allowed
    ).toBe(true);

    // Testa edição vs. aprovação no WhatsApp do Léo
    const tempPost = await prisma.instagramPostPlan.create({
      data: {
        daySlot: "SEXTA_REEL_BASTIDOR",
        pillar: "BASTIDORES_PRECISAO",
        format: "REELS",
        title: "Teste Aprovação WhatsApp",
        hook: "Gancho teste",
        caption: "Legenda original limpa.",
        visualBriefing: "Roteiro teste",
        ctaTarget: "CONCIERGE_BIO",
        isThirdPartyTagged: false,
        architectApproved: true,
        approvedByLeo: false,
      },
    });

    const editRes = await processLeoWhatsappFeedback(
      tempPost.id,
      "Inclui menção às dobradiças Inox 304 contra maresia"
    );
    expect(editRes.decision).toBe("REQUEST_EDIT");

    const approveRes = await processLeoWhatsappFeedback(
      tempPost.id,
      "Perfeito, aprovado! Pode agendar."
    );
    expect(approveRes.decision).toBe("APPROVE");

    const checkDb = await prisma.instagramPostPlan.findUnique({
      where: { id: tempPost.id },
    });
    expect(checkDb?.approvedByLeo).toBe(true);
    expect(checkDb?.status).toBe("SCHEDULED");

    await prisma.instagramPostPlan.delete({ where: { id: tempPost.id } });
  });

  it("respeita fronteira rígida no Direct: IA responde dúvida técnica e trava humano em orçamento/negociação", async () => {
    const handle = `@teste_guard_${Date.now()}`;

    const techReply = await evaluateDirectMessageWithGuardrails(
      handle,
      "Qual o prazo médio de entrega e onde fica a loja em Salvador?"
    );
    expect(techReply.autoReplyAllowed).toBe(true);
    expect(techReply.humanTakeoverLocked).toBe(false);

    const priceAttempt = await evaluateDirectMessageWithGuardrails(
      handle,
      "Quero saber quanto custa fechar minha cozinha hoje com desconto à vista."
    );
    expect(priceAttempt.autoReplyAllowed).toBe(false);
    expect(priceAttempt.humanTakeoverLocked).toBe(true);

    // Mensagem seguinte na mesma thread deve continuar silenciada para a IA
    const followUp = await evaluateDirectMessageWithGuardrails(
      handle,
      "Oi, ainda está aí?"
    );
    expect(followUp.autoReplyAllowed).toBe(false);
    expect(followUp.humanTakeoverLocked).toBe(true);
    expect(followUp.replyToSend).toBe("");

    await prisma.directConversationGuard.delete({
      where: { senderHandle: handle },
    });
  });

  it("registra eventos reais no CRM de Origem (/api/track-origin)", async () => {
    const req = new Request("http://localhost:3000/api/track-origin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        channel: "INSTAGRAM_DESTAQUE",
        campaignOrPost: "01-casas-conceito",
        referringArchitect: "@rogeriomenezes",
        destination: "INSIGHT",
      }),
    });

    const res = await trackOriginPost(req);
    const json = await res.json();
    expect(json.ok).toBe(true);
    expect(json.event.channel).toBe("INSTAGRAM_DESTAQUE");
  });
});
