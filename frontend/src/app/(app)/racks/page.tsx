import type { Metadata } from "next";

import { PageContainer } from "@/components/layout/page-header";
import { RacksView } from "@/features/racks/racks-view";
import { apiGet } from "@/lib/api/server";
import type { Datacenter, Rack, RackStats } from "@/lib/types/inventory";

export const metadata: Metadata = { title: "Armoires" };

export default async function RacksPage() {
  const [racks, stats, datacenters] = await Promise.all([
    apiGet<Rack[]>("/api/racks"),
    apiGet<RackStats>("/api/racks/stats"),
    apiGet<Datacenter[]>("/api/datacenters"),
  ]);

  return (
    <PageContainer>
      <RacksView racks={racks} stats={stats} datacenters={datacenters} />
    </PageContainer>
  );
}
