"use client";

import Link from "next/link";
import { ArrowLeft, Pencil, Plus, Trash2, X } from "lucide-react";

import { StateBadge } from "@/components/common/status-badge";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatDate, unitReference } from "@/lib/format";
import { EQUIPMENT_KIND_LABELS } from "@/lib/labels";
import type { RackUnit } from "@/lib/types/inventory";

interface Props {
  position: number;
  unit?: RackUnit;
  capacity: number;
  onClose: () => void;
  onEdit: (unit: RackUnit) => void;
  onDelete: (unit: RackUnit) => void;
  onCreateHere: (position: number) => void;
}

const iconButton = "rounded-md p-1.5 text-stone-600 hover:bg-stone-100 hover:text-foreground";

export const PanelSection = ({ children }: { children: React.ReactNode }) => (
  <div className="mb-1.5 mt-4 text-[11px] font-semibold tracking-wide text-muted-foreground">{children}</div>
);

/** Panneau latéral : détails de l'unité sélectionnée dans la vue 3D. */
export function UnitDetailPanel({ position, unit, capacity, onClose, onEdit, onDelete, onCreateHere }: Props) {
  if (!unit) {
    return (
      <>
        <div className="flex items-center justify-between">
          <b className="text-base">{unitReference(position)}</b>
          <button type="button" onClick={onClose} className={iconButton} aria-label="Fermer">
            <X className="h-[15px] w-[15px]" />
          </button>
        </div>
        <p className="mt-2.5 text-muted-foreground">Position libre.</p>
        <Button className="mt-3.5" onClick={() => onCreateHere(position)}>
          <Plus />
          Créer une unité ici
        </Button>
      </>
    );
  }

  return (
    <>
      <div className="flex items-center justify-between">
        <div>
          <b className="text-base">{unit.reference}</b>
          <div className="text-muted-foreground">Détails de l&apos;unité</div>
        </div>
        <div className="flex gap-0.5">
          <button type="button" title="Modifier" className={iconButton} onClick={() => onEdit(unit)}>
            <Pencil className="h-[15px] w-[15px]" />
          </button>
          <button type="button" title="Supprimer" className={`${iconButton} hover:bg-[#fef3f2] hover:text-[#b42318]`} onClick={() => onDelete(unit)}>
            <Trash2 className="h-[15px] w-[15px]" />
          </button>
          <button type="button" onClick={onClose} className={iconButton} aria-label="Fermer">
            <X className="h-[15px] w-[15px]" />
          </button>
        </div>
      </div>

      <PanelSection>INFORMATIONS GÉNÉRALES</PanelSection>
      <div className="text-[12.5px] leading-7">
        Référence : <b>{unit.reference}</b>
        <br />
        Description : {unit.description}
        <br />
        Installée le : {formatDate(unit.installedOn)}
      </div>
      <PanelSection>POSITION DANS LE RACK</PanelSection>
      <div className="text-[12.5px]">
        Position <b>{unit.position}</b> / {capacity} · Hauteur 1U
      </div>
      <PanelSection>ÉQUIPEMENT INSTALLÉ</PanelSection>
      {unit.equipment ? (
        <Card className="p-3">
          <div className="flex items-center gap-2">
            <b>{unit.equipment.reference}</b>
            <span className="ml-auto">
              <StateBadge state={unit.equipment.state} />
            </span>
          </div>
          <div className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
            {EQUIPMENT_KIND_LABELS[unit.equipment.kind]} · {unit.equipment.brand}
            {unit.equipment.specs && (
              <>
                <br />
                {unit.equipment.specs}
              </>
            )}
          </div>
        </Card>
      ) : (
        <p className="text-muted-foreground">
          Aucun équipement.{" "}
          <Link href="/equipments/servers" className="font-medium text-primary underline">
            Affecter un serveur
          </Link>
        </p>
      )}

      <Button variant="outline" className="mt-5 w-full" onClick={onClose}>
        <ArrowLeft />
        Retour à la liste
      </Button>
    </>
  );
}
