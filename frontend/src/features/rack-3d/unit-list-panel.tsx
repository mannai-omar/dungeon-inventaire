"use client";

import { Badge } from "@/components/ui/badge";
import { EQUIPMENT_KIND_LABELS } from "@/lib/labels";
import type { RackUnit } from "@/lib/types/inventory";

/** Liste des unités occupées, de la plus haute à la plus basse. */
export function UnitListPanel({ units, onSelect }: { units: RackUnit[]; onSelect: (position: number) => void }) {
  return (
    <>
      <b className="text-[15px]">Unités de stockage</b>
      <p className="mb-3.5 mt-1 text-xs text-muted-foreground">Cliquez sur une unité pour la sélectionner</p>
      {units.length === 0 && <p className="text-muted-foreground">Aucune unité occupée.</p>}
      <div className="flex flex-col gap-2">
        {units.map((u) => (
          <button
            key={u.id}
            type="button"
            onClick={() => onSelect(u.position)}
            className="flex w-full items-center justify-between rounded-lg border border-stone-100 px-3 py-2.5 text-left hover:bg-stone-50"
          >
            <div className="min-w-0">
              <b className="text-primary">{u.reference}</b>
              <div className="truncate text-[11.5px] text-muted-foreground">
                {u.equipment ? `${EQUIPMENT_KIND_LABELS[u.equipment.kind]} ${u.equipment.reference}` : u.description}
              </div>
            </div>
            <Badge variant="info">Occupée</Badge>
          </button>
        ))}
      </div>
    </>
  );
}
