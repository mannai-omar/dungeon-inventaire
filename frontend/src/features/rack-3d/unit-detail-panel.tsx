"use client";

import { ArrowLeft, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { formatDate, unitReference } from "@/lib/format";
import type { RackUnit } from "@/lib/types/inventory";

interface Props {
  position: number;
  unit?: RackUnit;
  capacity: number;
  onClose: () => void;
}

const Section = ({ children }: { children: React.ReactNode }) => (
  <div className="mb-1.5 mt-4 text-[11px] font-semibold tracking-wide text-muted-foreground">{children}</div>
);

/** Panneau latéral : détails de l'unité sélectionnée dans la vue 3D. */
export function UnitDetailPanel({ position, unit, capacity, onClose }: Props) {
  return (
    <>
      <div className="flex items-center justify-between">
        <div>
          <b className="text-base">{unitReference(position)}</b>
          <div className="text-muted-foreground">{unit ? "Détails de l'unité" : "Position libre"}</div>
        </div>
        <button type="button" onClick={onClose} className="rounded-md p-1.5 text-stone-600 hover:bg-stone-100" aria-label="Fermer">
          <X className="h-[15px] w-[15px]" />
        </button>
      </div>

      {unit ? (
        <>
          <Section>INFORMATIONS GÉNÉRALES</Section>
          <div className="text-[12.5px] leading-7">
            Référence : <b>{unit.reference}</b>
            <br />
            Description : {unit.description}
            <br />
            Installée le : {formatDate(unit.installedOn)}
          </div>
          <Section>POSITION DANS LE RACK</Section>
          <div className="text-[12.5px]">
            Position <b>{unit.position}</b> / {capacity} · Hauteur 1U
          </div>
        </>
      ) : (
        <p className="mt-3 text-muted-foreground">Aucune unité n&apos;est déclarée à cette position.</p>
      )}

      <Button variant="outline" className="mt-5 w-full" onClick={onClose}>
        <ArrowLeft />
        Retour à la liste
      </Button>
    </>
  );
}
