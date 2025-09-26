"use client";

import { useEffect, useMemo } from "react";
import { Server } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";

import { FormSection, SelectField, TextField } from "@/components/form/fields";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useApiMutation } from "@/hooks/use-api-mutation";
import { api } from "@/lib/api/client";
import { unitReference } from "@/lib/format";
import { toUnitRequest, unitDefaults, unitSchema, type UnitFormInput, type UnitFormValues } from "@/lib/schemas/unit";
import type { Rack, RackUnit } from "@/lib/types/inventory";
import { formResolver } from "@/lib/schemas/helpers";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  rack: Rack;
  units: RackUnit[];
  /** Unité à modifier ; absente pour une création. */
  unit?: RackUnit;
  /** Position présélectionnée (« Créer une unité ici »). */
  initialPosition?: number | null;
  /** Position choisie, affichée en jaune dans la vue 3D en temps réel. */
  onPreview: (position: number | null) => void;
  onSaved: (position: number) => void;
}

/**
 * Formulaire d'unité affiché à côté de la vue 3D (sans la masquer) :
 * chaque changement de position met à jour l'aperçu en temps réel.
 */
export function UnitFormDialog({ open, onOpenChange, rack, units, unit, initialPosition, onPreview, onSaved }: Props) {
  const mutate = useApiMutation();
  const form = useForm<UnitFormInput, unknown, UnitFormValues>({
    resolver: formResolver(unitSchema),
    defaultValues: unitDefaults(unit, initialPosition),
  });
  const position = useWatch({ control: form.control, name: "position" });

  useEffect(() => {
    if (open) form.reset(unitDefaults(unit, initialPosition));
  }, [open, unit, initialPosition, form]);

  useEffect(() => {
    onPreview(open && position ? Number(position) : null);
  }, [open, position, onPreview]);

  /** Seules les positions libres sont proposées (plus la position actuelle en modification). */
  const freePositions = useMemo(() => {
    const taken = new Set(units.filter((u) => u.id !== unit?.id).map((u) => u.position));
    return Array.from({ length: rack.capacityUnits }, (_, i) => i + 1).filter((p) => !taken.has(p));
  }, [units, unit, rack.capacityUnits]);

  async function onSubmit(values: UnitFormValues) {
    const body = toUnitRequest(values);
    const result = unit
      ? await mutate(() => api.put<RackUnit>(`/units/${unit.id}`, body), { success: `Unité ${unit.reference} mise à jour`, form })
      : await mutate(() => api.post<RackUnit>(`/racks/${rack.id}/units`, body), { success: `Unité ${unitReference(body.position)} ajoutée`, form });
    if (result.ok) {
      onOpenChange(false);
      onSaved(body.position);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        overlayClassName="bg-[rgba(15,14,31,.12)]"
        className="left-auto right-[380px] top-[70px] max-w-[470px] translate-x-0 translate-y-0 data-[state=open]:zoom-in-100"
      >
        <DialogHeader>
          <DialogTitle>
            <Server />
            {unit ? `Modifier l'unité ${unit.reference}` : "Ajouter une unité"}
          </DialogTitle>
          <DialogDescription>
            {unit ? "Les changements de position sont visibles en temps réel." : "L'aperçu 3D se met à jour en temps réel."}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
            <div className="grid grid-cols-2 gap-x-3.5 gap-y-3">
              <FormSection>Informations générales</FormSection>
              <div className="col-span-2 flex flex-col gap-1.5 sm:col-span-1">
                <Label htmlFor="unit-reference">Référence</Label>
                <Input id="unit-reference" value={position ? unitReference(Number(position)) : ""} placeholder="Calculée automatiquement" readOnly />
              </div>
              <TextField control={form.control} name="description" label="Description" placeholder="ex : Serveur web" required half />
              <TextField control={form.control} name="installedOn" label="Date d'installation" type="date" required />
              <FormSection>Position dans le rack</FormSection>
              <SelectField
                control={form.control}
                name="position"
                label={`Position (1-${rack.capacityUnits})`}
                required
                placeholder="Choisir une position libre"
                options={freePositions.map((p) => ({ value: String(p), label: `Position ${p}` }))}
              />
            </div>
            {position && (
              <div className="mt-3 rounded-lg border border-[#fde272] bg-[#fefbe8] p-3 leading-7">
                <b className="text-[#a15c07]">Position sélectionnée : {position}</b>
                <br />
                Référence calculée : {unitReference(Number(position))}
                <br />
                <span className="text-[#067647]">✓ Position libre</span>
              </div>
            )}
            <DialogFooter className="mt-5">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Annuler
              </Button>
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {unit ? "Mettre à jour" : "Ajouter"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
