"use client";

import Link from "next/link";
import { useState } from "react";
import { Database, Plus } from "lucide-react";

import { DatacenterStatusBadge } from "@/components/common/status-badge";
import { SearchInput, matchesQuery } from "@/components/common/search-input";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatDate } from "@/lib/format";
import type { Datacenter } from "@/lib/types/inventory";
import { DatacenterFormDialog } from "./datacenter-form-dialog";
import { LazyLocationMap } from "./location-map-lazy";

export function DatacentersView({ datacenters }: { datacenters: Datacenter[] }) {
  const [query, setQuery] = useState("");
  const [creating, setCreating] = useState(false);
  const list = datacenters.filter((d) => matchesQuery(query, d.name, d.address));

  return (
    <>
      <PageHeader icon={Database} title="Centres de données">
        <Button onClick={() => setCreating(true)}>
          <Plus />
          Ajouter
        </Button>
      </PageHeader>
      <DatacenterFormDialog open={creating} onOpenChange={setCreating} />

      <div className="my-4 flex items-center gap-3">
        <SearchInput value={query} onChange={setQuery} placeholder="Rechercher un centre de données…" className="w-[320px]" />
        <span className="text-muted-foreground">
          {list.length} centre{list.length > 1 ? "s" : ""} de données
        </span>
      </div>

      {list.length === 0 ? (
        <p className="text-muted-foreground">Aucun centre de données.</p>
      ) : (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(320px,1fr))] gap-4">
          {list.map((d) => (
            <Card key={d.id} className="flex flex-col gap-2.5 p-4">
              <div className="flex items-center justify-between">
                <b className="text-[15px]">{d.name}</b>
                <DatacenterStatusBadge status={d.status} />
              </div>
              {d.description && <p className="text-xs leading-relaxed text-muted-foreground">{d.description}</p>}
              <div className="text-xs leading-7">
                <span className="text-muted-foreground">Adresse :</span> {d.address}
                <br />
                <span className="text-muted-foreground">Capacité :</span> {d.serverCapacity.toLocaleString("fr-FR")} serveurs
                <br />
                <span className="text-muted-foreground">Armoires :</span> {d.rackCount}
              </div>
              <div className="h-40">
                <LazyLocationMap latitude={d.latitude} longitude={d.longitude} zoom={13} />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-muted-foreground">Créé le {formatDate(d.openedOn)}</span>
                <Button asChild size="sm">
                  <Link href={`/datacenters/${d.id}`}>Détails</Link>
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
