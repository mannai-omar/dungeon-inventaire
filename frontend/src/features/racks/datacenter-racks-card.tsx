"use client";

import { useState } from "react";
import { Plus } from "lucide-react";

import { SearchInput, matchesQuery } from "@/components/common/search-input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { nextRackReference } from "@/lib/schemas/rack";
import type { Datacenter, Rack } from "@/lib/types/inventory";
import { RackFormDialog } from "./rack-form-dialog";
import { RackTable } from "./rack-table";

interface Props {
  datacenter: Datacenter;
  racks: Rack[];
  allRacks: Rack[];
  datacenters: Datacenter[];
}

/** Liste des armoires d'un datacenter (fiche détaillée). */
export function DatacenterRacksCard({ datacenter, racks, allRacks, datacenters }: Props) {
  const [query, setQuery] = useState("");
  const [creating, setCreating] = useState(false);
  const list = racks.filter((r) => matchesQuery(query, r.reference));

  return (
    <Card className="mt-4 px-4 py-3.5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <b>Liste des armoires</b>
        <div className="flex items-center gap-3">
          <SearchInput value={query} onChange={setQuery} placeholder="Rechercher par référence…" className="w-[240px]" />
          <Button size="sm" onClick={() => setCreating(true)}>
            <Plus />
            Ajouter
          </Button>
        </div>
      </div>
      <RackTable racks={list} datacenters={datacenters} showDatacenter={false} />
      <RackFormDialog
        open={creating}
        onOpenChange={setCreating}
        datacenters={datacenters}
        datacenterId={datacenter.id}
        suggestedReference={nextRackReference(allRacks)}
      />
    </Card>
  );
}
