import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const MeetingSchema = z.object({
  clientName: z.string().min(2),
  clientWhatsapp: z.string().min(8),
  clientEmail: z.string().email(),
  obraNeighborhood: z.string().optional(),
  constructionStage: z.string().min(2),
  preferredDate: z.string().min(4),
  preferredSlot: z.string().min(2),
  topic: z.string().min(3),
  leadSourceChannel: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = MeetingSchema.parse(body);

    const config = await prisma.pricingConfig.findFirst({
      where: { isActive: true },
    });

    const slugCode = Math.random().toString(36).substring(2, 10);
    const meetRoomUrl =
      config?.googleMeetBookingUrl && config.googleMeetBookingUrl !== "https://meet.google.com/new"
        ? config.googleMeetBookingUrl
        : `https://meet.google.com/dlx-${slugCode.slice(0, 4)}-${slugCode.slice(4, 7)}`;

    // Persistência determinística real no banco antes de confirmar ao usuário
    const booking = await prisma.meetingBooking.create({
      data: {
        clientName: parsed.clientName,
        clientWhatsapp: parsed.clientWhatsapp,
        clientEmail: parsed.clientEmail,
        obraNeighborhood: parsed.obraNeighborhood || "Salvador / RMS",
        constructionStage: parsed.constructionStage,
        preferredDate: parsed.preferredDate,
        preferredSlot: parsed.preferredSlot,
        topic: parsed.topic,
        leadSourceChannel: parsed.leadSourceChannel || "DIRETO_SITE",
        meetRoomUrl,
        status: "CONFIRMED",
      },
    });

    return NextResponse.json({
      ok: true,
      booking,
    });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error:
          error instanceof Error
            ? error.message
            : "Erro ao registrar agendamento.",
      },
      { status: 400 }
    );
  }
}
