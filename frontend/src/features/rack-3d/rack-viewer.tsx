"use client";

import dynamic from "next/dynamic";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useState } from "react";
import { Plus, RotateCcw } from "lucide-react";

import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { SetBreadcrumb } from "@/components/layout/breadcrumbs";
import { Button } from "@/components/ui/button";
import { useApiMutation } from "@/hooks/use-api-mutation";
import { api } from "@/lib/api/client";
import { unitReference } from "@/lib/format";
import type { Rack, RackUnit } from "@/lib/types/inventory";
import { UNIT_COLORS } from "./rack-geometry";
import { RackStatsCard } from "./rack-stats-card";
import { UnitDetailPanel } from "./unit-detail-panel";
import { UnitFormDialog } from "./unit-form-dialog";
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

type UnitForm = { open: false } | { open: true; unit?: RackUnit; position?: number | null };

/** Vue 3D interactive d'une armoire : rotation, zoom, sélection et gestion des unités. */
export function RackViewer({ rack, units }: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const mutate = useApiMutation();
  const initial = Number(searchParams.get("unit")) || null;

  const [selected, setSelected] = useState<number | null>(initial);
  const [focus, setFocus] = useState<number | null>(null);
  const [resetKey, setResetKey] = useState(0);
  const [preview, setPreview] = useState<number | null>(null);
  const [unitForm, setUnitForm] = useState<UnitForm>({ open: false });
  const [deleting, setDeleting] = useState<RackUnit | null>(null);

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

  async function deleteUnit(unit: RackUnit) {
    const result = await mutate(() => api.delete(`/units/${unit.id}`), { success: `Unité ${unit.reference} supprimée` });
    if (result.ok) select(null);
  }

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
          preview={preview}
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
          <Button variant="brand" onClick={() => setUnitForm({ open: true })}>
            <Plus />
            Ajouter une unité
          </Button>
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
            onEdit={(unit) => setUnitForm({ open: true, unit })}
            onDelete={setDeleting}
            onCreateHere={(position) => setUnitForm({ open: true, position })}
          />
        ) : (
          <UnitListPanel units={units} onSelect={select} />
        )}
      </aside>

      <UnitFormDialog
        open={unitForm.open}
        onOpenChange={(open) => !open && setUnitForm({ open: false })}
        rack={rack}
        units={units}
        unit={unitForm.open ? unitForm.unit : undefined}
        initialPosition={unitForm.open ? unitForm.position : undefined}
        onPreview={setPreview}
        onSaved={select}
      />

      {deleting && (
        <ConfirmDialog
          open
          onOpenChange={(open) => !open && setDeleting(null)}
          title={`Supprimer l'unité ${deleting.reference} ?`}
          description={
            <>
              Êtes-vous sûr de vouloir supprimer l&apos;unité <b>{deleting.reference}</b> de l&apos;armoire {rack.reference} ?{" "}
              {deleting.equipment && (
                <>
                  L&apos;équipement <b>{deleting.equipment.reference}</b> sera détaché.{" "}
                </>
              )}
              L&apos;unité redeviendra libre (grise) dans la vue 3D.
            </>
          }
          confirmLabel="Supprimer"
          onConfirm={() => deleteUnit(deleting)}
        />
      )}
    </div>
  );
}
