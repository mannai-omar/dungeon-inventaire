import type { Metadata } from "next";

import { PageContainer } from "@/components/layout/page-header";
import { ServersView } from "@/features/servers/servers-view";
import { apiGet } from "@/lib/api/server";
import type { Datacenter, Rack, Server } from "@/lib/types/inventory";

export const metadata: Metadata = { title: "Serveurs" };

export default async function ServersPage() {
  const [servers, datacenters, racks] = await Promise.all([
    apiGet<Server[]>("/api/servers"),
    apiGet<Datacenter[]>("/api/datacenters"),
    apiGet<Rack[]>("/api/racks"),
  ]);
  return (
    <PageContainer>
      <ServersView servers={servers} datacenters={datacenters} racks={racks} />
    </PageContainer>
  );
}
