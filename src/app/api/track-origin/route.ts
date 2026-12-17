import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const VALID_CHANNELS = new Set([
  "INSTAGRAM_FEED",
  "INSTAGRAM_BIO",
  "INSTAGRAM_DESTAQUE",
  "FACEBOOK",
  "ARQUITETO_PARCEIRO",
  "GOOGLE",
  "INDICACAO",
  "DIRETO_SITE",
]);

// Mesmos valores aceitos pela tabela marketing.eventos_lead no Supabase
const VALID_DESTINATIONS = new Set(["INSIGHT", "WHATSAPP", "GOOGLE_MEET", "PORTFOLIO"]);

function normalizeLeadChannel(raw?: string | null): string {
  const clean = String(raw || "INSTAGRAM_BIO").trim().toUpperCase();
  if (clean.includes("FEED") || clean.includes("REEL")) return "INSTAGRAM_FEED";
  if (clean.includes("DESTAQUE") || clean.includes("HIGHLIGHT")) return "INSTAGRAM_DESTAQUE";
  if (clean.includes("FACE") || clean === "FB") return "FACEBOOK";
  if (clean.includes("ARQ")) return "ARQUITETO_PARCEIRO";
  if (clean.includes("GOOGLE")) return "GOOGLE";
  if (clean.includes("INDICA")) return "INDICACAO";
  if (VALID_CHANNELS.has(clean)) return clean;
  return "INSTAGRAM_BIO";
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const channel = normalizeLeadChannel(body.channel);
    const rawDestination = String(body.destination || "INSIGHT").toUpperCase();
    const destination = VALID_DESTINATIONS.has(rawDestination) ? rawDestination : "INSIGHT";

    const event = await prisma.leadAttributionEvent.create({
      data: {
        channel,
        campaignOrPost: body.campaignOrPost ? String(body.campaignOrPost) : null,
        referringArchitect: body.referringArchitect
          ? String(body.referringArchitect)
          : null,
        destination,
        sessionId: body.sessionId ? String(body.sessionId) : null,
        meetingId: body.meetingId ? String(body.meetingId) : null,
      },
    });

    return NextResponse.json({ ok: true, event });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Erro ao registrar origem." },
      { status: 400 }
    );
  }
}
