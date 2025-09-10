import type { Metadata } from "next";

import { PageContainer } from "@/components/layout/page-header";
import { DisksView } from "@/features/disks/disks-view";
import { apiGet } from "@/lib/api/server";
import type { Disk, StorageBay } from "@/lib/types/inventory";

export const metadata: Metadata = { title: "Disques" };

export default async function DisksPage() {
  const [disks, bays] = await Promise.all([apiGet<Disk[]>("/api/disks"), apiGet<StorageBay[]>("/api/storage-bays")]);
  return (
    <PageContainer>
      <DisksView disks={disks} bays={bays} />
    </PageContainer>
  );
}
