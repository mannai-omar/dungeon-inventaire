"use client";

import { Check, Filter, RotateCcw } from "lucide-react";

import { FilterSelect } from "@/components/common/filter-select";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { NETWORK_TYPES, NETWORK_TYPE_LABELS, STATE_SHORT_LABELS } from "@/lib/labels";
import type { Datacenter, OperationalState } from "@/lib/types/inventory";
import { cn } from "@/lib/utils";

export interface NetworkFilters {
  type: string;
  state: string;
  datacenterId: string;
}

export const EMPTY_FILTERS: NetworkFilters = { type: "", state: "", datacenterId: "" };

const STATE_CHIPS: OperationalState[] = ["EN_SERVICE", "EN_MAINTENANCE", "EN_PANNE", "EN_ATTENTE_DE_CONFIGURATION"];

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  filters: NetworkFilters;
  onChange: (filters: NetworkFilters) => void;
  datacenters: Datacenter[];
  resultCount: number;
}

/** Panneau latéral de filtres avancés : type, statut et centre de données. */
export function NetworkFiltersSheet({ open, onOpenChange, filters, onChange, datacenters, resultCount }: Props) {
  const set = (patch: Partial<NetworkFilters>) => onChange({ ...filters, ...patch });

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent>
        <SheetTitle>Filtres avancés</SheetTitle>
        <SheetDescription className="mb-5 mt-1">Affinez la liste des équipements</SheetDescription>

        <Label className="mb-1.5 block">Type</Label>
        <FilterSelect
          className="w-full"
          value={filters.type}
          onChange={(type) => set({ type })}
          allLabel="Tous les types"
          options={NETWORK_TYPES.map((t) => ({ value: t, label: NETWORK_TYPE_LABELS[t] }))}
        />

        <Label className="mb-1.5 mt-4 block">Statut</Label>
        <div className="flex flex-wrap gap-2">
          {STATE_CHIPS.map((s) => {
            const active = filters.state === s;
            return (
              <button
                key={s}
                type="button"
                onClick={() => set({ state: active ? "" : s })}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs",
                  active ? "border-[#c7c5ea] bg-sidebar-active font-semibold text-primary" : "bg-white",
                )}
              >
                {active && <Check className="h-3 w-3" />}
                {STATE_SHORT_LABELS[s]}
              </button>
            );
          })}
        </div>

        <Label className="mb-1.5 mt-4 block">Centre de données</Label>
        <FilterSelect
          className="w-full"
          value={filters.datacenterId}
          onChange={(datacenterId) => set({ datacenterId })}
          allLabel="Tous"
          options={datacenters.map((d) => ({ value: String(d.id), label: d.name }))}
        />

        <div className="flex-1" />
        <Button className="w-full" onClick={() => onOpenChange(false)}>
          <Filter />
          Afficher {resultCount} résultat{resultCount > 1 ? "s" : ""}
        </Button>
        <Button variant="outline" className="mt-2 w-full" onClick={() => onChange(EMPTY_FILTERS)}>
          <RotateCcw />
          Réinitialiser
        </Button>
      </SheetContent>
    </Sheet>
  );
}
