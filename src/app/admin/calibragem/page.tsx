import { prisma } from "@/lib/prisma";
import { AdminNav } from "@/components/admin/AdminNav";
import { CalibrationClientForms } from "@/components/admin/CalibrationClientForms";

export const dynamic = "force-dynamic";

export default async function AdminCalibragemPage() {
  const config = await prisma.pricingConfig.findFirst({
    where: { isActive: true },
  });
  const suppliers = await prisma.supplierCatalogItem.findMany({
    where: { isActive: true },
    orderBy: { category: "asc" },
  });
  const competitors = await prisma.competitorProfile.findMany({
    where: { isActive: true },
  });
  const regions = await prisma.allowedRegion.findMany({
    where: { isActive: true },
  });

  return (
    <div>
      <AdminNav />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
        {config && (
          <CalibrationClientForms
            initialConfig={config}
            suppliers={suppliers}
            competitors={competitors}
            regions={regions}
          />
        )}
      </div>
    </div>
  );
}
