import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateReelsFirstPostIdea } from "@/lib/ai/instagram-agents";
import { evaluateDirectMessageWithGuardrails } from "@/lib/ai/direct-guardrails";
import {
  verifyPostPublishGovernance,
  processLeoWhatsappFeedback,
} from "@/lib/ai/whatsapp-approval-orchestrator";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { action } = body;

    if (action === "GENERATE_POST") {
      const suppliers = await prisma.supplierCatalogItem.findMany({
        where: { isActive: true },
        take: 6,
      });
      const highlights = suppliers.map((s) => `${s.brand} ${s.modelName}`);
      const daySlot =
        body.daySlot || "SEGUNDA_REEL_COLLAB";
      const collabArchitect = body.collabArchitect
        ? String(body.collabArchitect).trim()
        : undefined;

      const idea = await generateReelsFirstPostIdea(
        daySlot,
        String(body.topicFocus || "Espaço Gourmet Assinado em Salvador"),
        highlights,
        collabArchitect
      );

      const saved = await prisma.instagramPostPlan.create({
        data: {
          daySlot: idea.daySlot,
          pillar: idea.pillar,
          format: idea.format,
          title: idea.title,
          hook: idea.hook,
          caption: idea.caption,
          visualBriefing: idea.visualBriefing,
          ctaTarget: idea.ctaTarget,
          isThirdPartyTagged: idea.isThirdPartyTagged,
          collabArchitect: idea.collabArchitect || null,
          architectApproved: !idea.isThirdPartyTagged,
          approvedByLeo: false,
          status: idea.isThirdPartyTagged
            ? "AWAITING_ARCHITECT"
            : "AWAITING_LEO_WHATSAPP",
        },
      });

      return NextResponse.json({ ok: true, post: saved });
    }

    if (action === "MARK_ARCHITECT_APPROVED") {
      const updated = await prisma.instagramPostPlan.update({
        where: { id: String(body.postId) },
        data: {
          architectApproved: true,
          status: "AWAITING_LEO_WHATSAPP",
        },
      });
      return NextResponse.json({ ok: true, post: updated });
    }

    if (action === "SIMULATE_LEO_WHATSAPP_REPLY") {
      const result = await processLeoWhatsappFeedback(
        String(body.postId),
        String(body.leoMessage || "")
      );
      return NextResponse.json({ ok: true, result });
    }

    if (action === "SCHEDULE_POST") {
      const current = await prisma.instagramPostPlan.findUnique({
        where: { id: String(body.postId) },
      });
      if (!current) {
        return NextResponse.json(
          { ok: false, error: "Post não encontrado." },
          { status: 404 }
        );
      }
      const check = verifyPostPublishGovernance(current);
      if (!check.allowed) {
        return NextResponse.json(
          { ok: false, error: check.reason },
          { status: 403 }
        );
      }
      const updated = await prisma.instagramPostPlan.update({
        where: { id: current.id },
        data: { status: "SCHEDULED" },
      });
      return NextResponse.json({ ok: true, post: updated });
    }

    if (action === "TEST_CONCIERGE") {
      const response = await evaluateDirectMessageWithGuardrails(
        String(body.senderHandle || "@cliente_salvador"),
        String(body.followerMessage || "")
      );
      return NextResponse.json({ ok: true, response });
    }

    if (action === "RESET_DIRECT_THREAD") {
      await prisma.directConversationGuard.deleteMany({
        where: { senderHandle: String(body.senderHandle || "@cliente_salvador") },
      });
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ ok: false, error: "Ação desconhecida." }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Erro nos agentes Instagram." },
      { status: 500 }
    );
  }
}
