"use client";

import dynamic from "next/dynamic";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useState } from "react";
import { RotateCcw } from "lucide-react";

import { SetBreadcrumb } from "@/components/layout/breadcrumbs";
import { Button } from "@/components/ui/button";
import { unitReference } from "@/lib/format";
import type { Rack, RackUnit } from "@/lib/types/inventory";
import { UNIT_COLORS } from "./rack-geometry";
import { RackStatsCard } from "./rack-stats-card";
import { UnitDetailPanel } from "./unit-detail-panel";
import { UnitListPanel } from "./unit-list-panel";

/** Three.js n'est chargé que dans le navigateur. */
const RackScene = dynamic(() => import("./rack-scene"), {
  ssr: false,
  loading: () => <div className="flex h-full items-center justify-center text-muted-foreground">Chargement de la vue 3D…</div>,
});

interface Props {
  rack: Rack;
  units: RackUnit[];
}

/** Vue 3D interactive d'une armoire : rotation, zoom et sélection d'une unité. */
export function RackViewer({ rack, units }: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initial = Number(searchParams.get("unit")) || null;

  const [selected, setSelected] = useState<number | null>(initial);
  const [focus, setFocus] = useState<number | null>(null);
  const [resetKey, setResetKey] = useState(0);

  const select = useCallback(
    (position: number | null) => {
      setSelected(position);
      setFocus(null);
      // L'unité sélectionnée est reflétée dans l'URL (liens partageables depuis les équipements).
      router.replace(position ? `/racks/${rack.id}?unit=${position}` : `/racks/${rack.id}`, { scroll: false });
    },
    [rack.id, router],
  );

  const resetView = () => {
    setFocus(null);
    setResetKey((k) => k + 1);
  };

  return (
    <div className="absolute inset-0 flex">
      <SetBreadcrumb
        items={[
          { label: "Armoires", href: "/racks" },
          { label: rack.reference, href: `/racks/${rack.id}` },
          ...(selected ? [{ label: unitReference(selected) }] : []),
        ]}
      />

      <div className="relative flex-1 overflow-hidden">
        <RackScene
          occupied={units.map((u) => u.position)}
          selected={selected}
          preview={null}
          focus={focus}
          resetKey={resetKey}
          onSelect={(p) => select(p === selected ? null : p)}
        />

        <div className="absolute left-1/2 top-4 flex -translate-x-1/2 gap-3">
          <Button variant="outline" onClick={resetView}>
            <RotateCcw />
            Vue globale
          </Button>
          {selected && <Button onClick={() => setFocus(selected)}>Zoom sur {unitReference(selected)}</Button>}
        </div>

        <RackStatsCard rack={rack} used={units.length} />

        <div className="absolute bottom-[58px] right-4 rounded-[10px] bg-white/90 px-2.5 py-1.5 text-[11.5px] text-muted-foreground">
          Glisser : rotation · Molette : zoom · Clic : sélection
        </div>
        <div className="absolute bottom-4 right-4 flex items-center gap-2 rounded-[10px] bg-white/90 px-3 py-2 text-xs text-stone-600">
          {[
            ["Occupée", UNIT_COLORS.occupied],
            ["Libre", UNIT_COLORS.free],
            ["Aperçu", UNIT_COLORS.preview],
            ["Sélection", UNIT_COLORS.selected],
          ].map(([label, color]) => (
            <span key={label} className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-[3px]" style={{ background: color }} />
              {label}
            </span>
          ))}
        </div>
      </div>

      <aside className="w-[340px] shrink-0 overflow-auto border-l bg-white p-[18px]">
        {selected ? (
          <UnitDetailPanel
            position={selected}
            unit={units.find((u) => u.position === selected)}
            capacity={rack.capacityUnits}
            onClose={() => select(null)}
          />
        ) : (
          <UnitListPanel units={units} onSelect={select} />
        )}
      </aside>
    </div>
  );
}
