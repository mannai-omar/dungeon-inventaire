import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Database, MapPin } from "lucide-react";

import { DatacenterStatusBadge } from "@/components/common/status-badge";
import { SetBreadcrumb } from "@/components/layout/breadcrumbs";
import { PageContainer, PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { DatacenterActions } from "@/features/datacenters/datacenter-actions";
import { LazyLocationMap } from "@/features/datacenters/location-map-lazy";
import { DatacenterRacksCard } from "@/features/racks/datacenter-racks-card";
import { apiGet } from "@/lib/api/server";
import { formatDate } from "@/lib/format";
import type { Datacenter, Rack } from "@/lib/types/inventory";

export const metadata: Metadata = { title: "Centre de données" };

function Field({ label, children, wide }: { label: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <div className={wide ? "col-span-2" : undefined}>
      <dt className="mb-0.5 text-muted-foreground">{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

export default async function DatacenterDetailPage({ params }: { params: { id: string } }) {
  const id = encodeURIComponent(params.id);
  const [datacenter, racks, datacenters] = await Promise.all([
    apiGet<Datacenter>(`/api/datacenters/${id}`),
    apiGet<Rack[]>("/api/racks"),
    apiGet<Datacenter[]>("/api/datacenters"),
  ]);

  return (
    <PageContainer>
      <SetBreadcrumb items={[{ label: "Centres de données", href: "/datacenters" }, { label: datacenter.name }]} />
      <PageHeader
        title={
          <span className="flex items-center gap-2.5">
            <Link href="/datacenters" className="rounded-md p-1.5 text-stone-600 hover:bg-stone-100" aria-label="Retour">
              <ArrowLeft className="h-[18px] w-[18px]" />
            </Link>
            <Database className="h-[22px] w-[22px]" />
            {datacenter.name}
            <DatacenterStatusBadge status={datacenter.status} />
          </span>
        }
      >
        <DatacenterActions datacenter={datacenter} />
      </PageHeader>

      <div className="mt-4 flex flex-col items-stretch gap-4 lg:flex-row">
        <Card className="flex-1 p-[18px]">
          <b>Détails</b>
          <dl className="mt-3.5 grid grid-cols-2 gap-x-5 gap-y-3.5 text-[12.5px]">
            <Field label="Nom">
              <b>{datacenter.name}</b>
            </Field>
            <Field label="Date de création">{formatDate(datacenter.openedOn)}</Field>
            <Field label="Description" wide>
              {datacenter.description || "—"}
            </Field>
            <Field label="Adresse">{datacenter.address}</Field>
            <Field label="Contact technique">{datacenter.technicalContact || "—"}</Field>
            <Field label="Latitude">{datacenter.latitude}</Field>
            <Field label="Longitude">{datacenter.longitude}</Field>
            <Field label="Capacité">{datacenter.serverCapacity.toLocaleString("fr-FR")} serveurs</Field>
            <Field label="Armoires">{datacenter.rackCount}</Field>
          </dl>
        </Card>
        <Card className="relative h-[320px] p-2.5 lg:w-[46%]">
          <LazyLocationMap latitude={datacenter.latitude} longitude={datacenter.longitude} interactive zoom={15} />
          <Badge className="absolute bottom-5 left-5 z-[500] bg-white">
            <MapPin />
            {datacenter.latitude}, {datacenter.longitude}
          </Badge>
        </Card>
      </div>

      <DatacenterRacksCard
        datacenter={datacenter}
        racks={racks.filter((r) => r.datacenterId === datacenter.id)}
        allRacks={racks}
        datacenters={datacenters}
      />
    </PageContainer>
  );
}
