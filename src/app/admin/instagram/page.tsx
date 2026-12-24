import { prisma } from "@/lib/prisma";
import { AdminNav } from "@/components/admin/AdminNav";
import { getInstagramProfileBlueprintSignature } from "@/lib/ai/instagram-agents";
import { InstagramAgentsStudio } from "@/components/admin/InstagramAgentsStudio";
import { InstagramContaReal } from "@/components/admin/InstagramContaReal";
import { lerContaInstagram } from "@/lib/instagram-conta";
import { FilaFotosInstagram } from "@/components/admin/FilaFotosInstagram";
import { RoteirosReels } from "@/components/admin/RoteirosReels";
import { lerRoteiroSalvo } from "@/lib/ai/roteiro-reels";

export const dynamic = "force-dynamic";

export default async function AdminInstagramPage() {
  const config = await prisma.pricingConfig.findFirst({
    where: { isActive: true },
  });
  const posts = await prisma.instagramPostPlan.findMany({
    orderBy: { createdAt: "desc" },
  });

  const contaReal = await lerContaInstagram();
  const fila = posts
    .filter((p) => p.mediaPaths.length > 0 && p.status !== "PUBLISHED")
    .sort((a, b) => (a.scheduledFor?.getTime() ?? 0) - (b.scheduledFor?.getTime() ?? 0))
    .map((p) => ({
      id: p.id,
      title: p.title,
      caption: p.caption,
      format: p.format,
      status: p.status,
      scheduledFor: p.scheduledFor ? p.scheduledFor.toISOString() : null,
      mediaPaths: p.mediaPaths,
      nota: p.leoFeedbackNotes,
    }));

  const roteiros = posts.flatMap((p) => {
    const roteiro = lerRoteiroSalvo(p.visualBriefing);
    return roteiro
      ? [{ id: p.id, criadoEm: p.createdAt.toISOString(), temVideo: p.mediaPaths.length > 0, roteiro }]
      : [];
  });

  const blueprint = getInstagramProfileBlueprintSignature(
    config?.instagramHandle || "@dluxomoveisplanejados"
  );

  return (
    <div>
      <AdminNav />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <InstagramContaReal resultado={contaReal} />
        <FilaFotosInstagram posts={fila} />
        <RoteirosReels roteiros={roteiros} />
        <InstagramAgentsStudio
          blueprint={blueprint}
          initialPosts={posts.filter((p) => !lerRoteiroSalvo(p.visualBriefing))}
        />
      </div>
    </div>
  );
}
