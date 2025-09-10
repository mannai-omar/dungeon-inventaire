"use client";

import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { HardDrive } from "lucide-react";
import { useForm } from "react-hook-form";

import { FormDialog } from "@/components/common/form-dialog";
import { SelectField, TextField } from "@/components/form/fields";
import { useApiMutation } from "@/hooks/use-api-mutation";
import { api } from "@/lib/api/client";
import { ALL_STATES, DISK_TYPES, DISK_TYPE_LABELS, STATE_LABELS } from "@/lib/labels";
import { NO_BAY, diskDefaults, diskSchema, toDiskRequest, type DiskFormInput, type DiskFormValues } from "@/lib/schemas/disk";
import type { Disk, StorageBay } from "@/lib/types/inventory";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  disk?: Disk;
  bays: StorageBay[];
}

/** Libellé d'une baie avec ses emplacements libres (le disque édité ne compte pas). */
export function bayOption(bay: StorageBay, disk?: Disk) {
  const used = bay.usedDisks - (disk?.storageBayId === bay.id ? 1 : 0);
  return { value: String(bay.id), label: `${bay.reference} · ${bay.maxDisks - used} emplacement(s) libre(s)` };
}

export function DiskFormDialog({ open, onOpenChange, disk, bays }: Props) {
  const mutate = useApiMutation();
  const form = useForm<DiskFormInput, unknown, DiskFormValues>({
    resolver: zodResolver(diskSchema),
    defaultValues: diskDefaults(disk),
  });

  useEffect(() => {
    if (open) form.reset(diskDefaults(disk));
  }, [open, disk, form]);

  async function onSubmit(values: DiskFormValues) {
    const body = toDiskRequest(values, disk?.utilization ?? 0);
    const result = disk
      ? await mutate(() => api.put<Disk>(`/disks/${disk.id}`, body), { success: `Disque ${values.reference} mis à jour`, form })
      : await mutate(() => api.post<Disk>("/disks", body), { success: `Disque ${values.reference} ajouté`, form });
    if (result.ok) onOpenChange(false);
  }

  const c = form.control;
  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      form={form}
      onSubmit={onSubmit}
      icon={HardDrive}
      title={disk ? `Modifier le disque ${disk.reference}` : "Ajouter un disque"}
      description={disk ? "Formulaire pré-rempli." : "Le disque peut être associé directement à une baie."}
      submitLabel={disk ? "Enregistrer" : "Ajouter"}
    >
      <TextField control={c} name="reference" label="Référence" placeholder="ex : DSK-040" required half />
      <SelectField control={c} name="diskType" label="Type" required half options={DISK_TYPES.map((t) => ({ value: t, label: DISK_TYPE_LABELS[t] }))} />
      <TextField control={c} name="capacityGb" label="Capacité (Go)" type="number" placeholder="ex : 3840" required half />
      <TextField control={c} name="speedMbps" label="Vitesse (Mo/s)" type="number" placeholder="ex : 6500" required half />
      <SelectField control={c} name="state" label="État" required half options={ALL_STATES.map((s) => ({ value: s, label: STATE_LABELS[s] }))} />
      <TextField control={c} name="health" label="Santé (%)" type="number" required half />
      <SelectField
        control={c}
        name="storageBayId"
        label="Baie de stockage"
        options={[{ value: NO_BAY, label: "Aucune (non associé)" }, ...bays.map((b) => bayOption(b, disk))]}
      />
    </FormDialog>
  );
}
