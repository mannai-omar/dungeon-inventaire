import type { Metadata } from "next";

import { PageContainer } from "@/components/layout/page-header";
import { DatacentersView } from "@/features/datacenters/datacenters-view";
import { apiGet } from "@/lib/api/server";
import type { Datacenter } from "@/lib/types/inventory";

export const metadata: Metadata = { title: "Centres de données" };

export default async function DatacentersPage() {
  const datacenters = await apiGet<Datacenter[]>("/api/datacenters");
  return (
    <PageContainer>
      <DatacentersView datacenters={datacenters} />
    </PageContainer>
  );
}
