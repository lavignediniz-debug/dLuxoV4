import { prisma } from "@/lib/prisma";
import { AdminNav } from "@/components/admin/AdminNav";
import { getInstagramProfileBlueprintSignature } from "@/lib/ai/instagram-agents";
import { InstagramAgentsStudio } from "@/components/admin/InstagramAgentsStudio";
import { InstagramContaReal } from "@/components/admin/InstagramContaReal";
import { lerContaInstagram } from "@/lib/instagram-conta";

export const dynamic = "force-dynamic";

export default async function AdminInstagramPage() {
  const config = await prisma.pricingConfig.findFirst({
    where: { isActive: true },
  });
  const posts = await prisma.instagramPostPlan.findMany({
    orderBy: { createdAt: "desc" },
  });

  const contaReal = await lerContaInstagram();

  const blueprint = getInstagramProfileBlueprintSignature(
    config?.instagramHandle || "@dluxomoveisplanejados"
  );

  return (
    <div>
      <AdminNav />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <InstagramContaReal resultado={contaReal} />
        <InstagramAgentsStudio blueprint={blueprint} initialPosts={posts} />
      </div>
    </div>
  );
}
