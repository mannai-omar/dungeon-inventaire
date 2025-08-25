"use client";

import { useState } from "react";
import { CheckCircle2, Gauge, LayoutGrid, Server } from "lucide-react";

import { FilterSelect } from "@/components/common/filter-select";
import { SearchInput, matchesQuery } from "@/components/common/search-input";
import { StatRow } from "@/components/common/stat-card";
import { PageHeader } from "@/components/layout/page-header";
import { Card } from "@/components/ui/card";
import { STATE_LABELS } from "@/lib/labels";
import type { Datacenter, OperationalState, Rack, RackStats } from "@/lib/types/inventory";
import { RackTable } from "./rack-table";

export const RACK_STATES: OperationalState[] = ["EN_SERVICE", "EN_MAINTENANCE", "HORS_SERVICE"];

interface Props {
  racks: Rack[];
  stats: RackStats;
  datacenters: Datacenter[];
}

export function RacksView({ racks, stats, datacenters }: Props) {
  const [query, setQuery] = useState("");
  const [datacenterId, setDatacenterId] = useState("");
  const [state, setState] = useState("");

  const list = racks.filter(
    (r) =>
      matchesQuery(query, r.reference) &&
      (!datacenterId || String(r.datacenterId) === datacenterId) &&
      (!state || r.state === state),
  );

  return (
    <>
      <PageHeader icon={Server} title="Armoires" />

      <StatRow
        stats={[
          { label: "Total armoires", value: stats.totalRacks, icon: Server },
          { label: "Unités utilisées", value: stats.usedUnits, icon: CheckCircle2, color: "#3538cd" },
          { label: "Unités libres", value: stats.freeUnits, icon: LayoutGrid, color: "#067647" },
          { label: "Taux d'occupation", value: `${stats.occupancyRate} %`, icon: Gauge, color: "#e8701a" },
        ]}
      />

      <Card className="px-4 py-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <SearchInput value={query} onChange={setQuery} placeholder="Rechercher par référence…" className="w-[260px]" />
            <FilterSelect
              value={datacenterId}
              onChange={setDatacenterId}
              allLabel="Tous les centres de données"
              options={datacenters.map((d) => ({ value: String(d.id), label: d.name }))}
            />
            <FilterSelect
              value={state}
              onChange={setState}
              allLabel="Tous les états"
              options={RACK_STATES.map((s) => ({ value: s, label: STATE_LABELS[s] }))}
            />
          </div>
          <span className="text-muted-foreground">
            {list.length} armoire{list.length > 1 ? "s" : ""}
          </span>
        </div>
        <RackTable racks={list} />
      </Card>
    </>
  );
}
