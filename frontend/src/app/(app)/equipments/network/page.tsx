import type { Metadata } from "next";

import { PageContainer } from "@/components/layout/page-header";
import { NetworkView } from "@/features/network/network-view";
import { apiGet } from "@/lib/api/server";
import type { Datacenter, NetworkEquipment, Rack } from "@/lib/types/inventory";

export const metadata: Metadata = { title: "Équipements réseau" };

export default async function NetworkEquipmentsPage() {
  const [equipments, datacenters, racks] = await Promise.all([
    apiGet<NetworkEquipment[]>("/api/network-equipments"),
    apiGet<Datacenter[]>("/api/datacenters"),
    apiGet<Rack[]>("/api/racks"),
  ]);
  return (
    <PageContainer>
      <NetworkView equipments={equipments} datacenters={datacenters} racks={racks} />
    </PageContainer>
  );
}
