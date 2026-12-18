import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { readJson } from "@/lib/json-field";
import type { InteractiveEnvironmentReport } from "@/lib/ai/dluxo-insight-agent";
import { OrcamentoResultado } from "@/components/novo/OrcamentoResultado";

export const dynamic = "force-dynamic";

export default async function OrcamentoSessao({ params }: { params: Promise<{ sessionId: string }> }) {
  const { sessionId } = await params;
  const session = await prisma.diagnosticSession.findUnique({
    where: { id: sessionId },
    include: { user: true, rooms: { orderBy: { roomOrder: "asc" } } },
  });
  if (!session) notFound();

  return (
    <OrcamentoResultado
      sessionId={session.id}
      clientName={session.user.name}
      obraCity={session.obraCity}
      obraNeighborhood={session.obraNeighborhood || ""}
      architectName={session.architectName}
      initialWhatsappOptIn={session.whatsappHumanEvalOptIn}
      rooms={session.rooms.map((r) => ({
        id: r.id,
        roomName: r.roomName,
        equivalentAreaM2: Number(r.equivalentAreaM2) || 0,
        report: readJson<InteractiveEnvironmentReport>(r.interactiveReportJson, {} as InteractiveEnvironmentReport),
      }))}
    />
  );
}
