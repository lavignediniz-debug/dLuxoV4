import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { InteractiveSessionDashboard } from "@/components/insight/InteractiveSessionDashboard";
import type { InteractiveEnvironmentReport } from "@/lib/ai/dluxo-insight-agent";
import { readJson } from "@/lib/json-field";

export const dynamic = "force-dynamic";

export default async function InsightSessionPanelPage({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}) {
  const { sessionId } = await params;

  const session = await prisma.diagnosticSession.findUnique({
    where: { id: sessionId },
    include: {
      user: true,
      rooms: {
        orderBy: { roomOrder: "asc" },
      },
    },
  });

  if (!session) {
    notFound();
  }

  const config = await prisma.pricingConfig.findFirst({
    where: { isActive: true },
  });

  const rooms = session.rooms.map((r) => ({
    id: r.id,
    roomOrder: r.roomOrder,
    roomName: r.roomName,
    roomType: r.roomType,
    equivalentAreaM2: r.equivalentAreaM2,
    report: readJson<InteractiveEnvironmentReport>(r.interactiveReportJson, {} as InteractiveEnvironmentReport),
  }));

  return (
    <InteractiveSessionDashboard
      sessionId={session.id}
      clientName={session.user.name}
      obraCity={session.obraCity}
      obraNeighborhood={session.obraNeighborhood || "Salvador"}
      obraCep={session.obraCep}
      constructionStage={session.constructionStage}
      architectName={session.architectName}
      initialWhatsappOptIn={session.whatsappHumanEvalOptIn}
      whatsappOfficialNumber={config?.whatsappOfficialNumber || "5571999990000"}
      rooms={rooms}
    />
  );
}
