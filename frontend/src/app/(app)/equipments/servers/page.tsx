import type { Metadata } from "next";

import { PageContainer } from "@/components/layout/page-header";
import { ServersView } from "@/features/servers/servers-view";
import { apiGet } from "@/lib/api/server";
import type { Server } from "@/lib/types/inventory";

export const metadata: Metadata = { title: "Serveurs" };

export default async function ServersPage() {
  const servers = await apiGet<Server[]>("/api/servers");
  return (
    <PageContainer>
      <ServersView servers={servers} />
    </PageContainer>
  );
}
