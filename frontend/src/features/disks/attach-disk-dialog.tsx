"use client";

import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { FormDialog } from "@/components/common/form-dialog";
import { SelectField } from "@/components/form/fields";
import { useApiMutation } from "@/hooks/use-api-mutation";
import { api } from "@/lib/api/client";
import { requiredSelect } from "@/lib/schemas/helpers";
import type { Disk, StorageBay } from "@/lib/types/inventory";
import { bayOption } from "./disk-form-dialog";

const schema = z.object({ storageBayId: requiredSelect("La baie est obligatoire.") });
type Values = z.infer<typeof schema>;

interface Props {
  disk: Disk | null;
  bays: StorageBay[];
  onOpenChange: (open: boolean) => void;
}

/** Association d'un disque à une baie ; le backend refuse une baie pleine. */
export function AttachDiskDialog({ disk, bays, onOpenChange }: Props) {
  const mutate = useApiMutation();
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { storageBayId: "" } });

  useEffect(() => {
    if (disk) form.reset({ storageBayId: "" });
  }, [disk, form]);

  async function onSubmit(values: Values) {
    if (!disk) return;
    const bay = bays.find((b) => String(b.id) === values.storageBayId);
    const result = await mutate(() => api.put<Disk>(`/disks/${disk.id}/bay`, { storageBayId: Number(values.storageBayId) }), {
      success: `Disque ${disk.reference} associé à ${bay?.reference ?? "la baie"}`,
      form,
    });
    if (result.ok) onOpenChange(false);
  }

  return (
    <FormDialog
      open={!!disk}
      onOpenChange={onOpenChange}
      form={form}
      onSubmit={onSubmit}
      icon={Link2}
      title={`Associer le disque ${disk?.reference ?? ""}`}
      description="Choisissez la baie de stockage de destination."
      submitLabel="Associer"
      className="max-w-[460px]"
    >
      <SelectField control={form.control} name="storageBayId" label="Baie de stockage" required options={bays.map((b) => bayOption(b))} />
    </FormDialog>
  );
}
