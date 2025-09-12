import type { Metadata } from "next";

import { PageContainer } from "@/components/layout/page-header";
import { StorageBaysView } from "@/features/storage-bays/storage-bays-view";
import { apiGet } from "@/lib/api/server";
import type { Datacenter, Rack, StorageBay } from "@/lib/types/inventory";

export const metadata: Metadata = { title: "Baies de stockage" };

export default async function StorageBaysPage() {
  const [bays, datacenters, racks] = await Promise.all([
    apiGet<StorageBay[]>("/api/storage-bays"),
    apiGet<Datacenter[]>("/api/datacenters"),
    apiGet<Rack[]>("/api/racks"),
  ]);
  return (
    <PageContainer>
      <StorageBaysView bays={bays} datacenters={datacenters} racks={racks} />
    </PageContainer>
  );
}
