"use client";

import { useEffect } from "react";
import { Server as ServerIcon } from "lucide-react";
import { useForm } from "react-hook-form";

import { FormDialog } from "@/components/common/form-dialog";
import { SelectField, TextField } from "@/components/form/fields";
import { useApiMutation } from "@/hooks/use-api-mutation";
import { api } from "@/lib/api/client";
import { ALL_STATES, STATE_LABELS } from "@/lib/labels";
import { serverDefaults, serverSchema, toServerRequest, type ServerFormInput, type ServerFormValues } from "@/lib/schemas/server";
import type { Server } from "@/lib/types/inventory";
import { formResolver } from "@/lib/schemas/helpers";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  server?: Server;
}

export function ServerFormDialog({ open, onOpenChange, server }: Props) {
  const mutate = useApiMutation();
  const form = useForm<ServerFormInput, unknown, ServerFormValues>({
    resolver: formResolver(serverSchema),
    defaultValues: serverDefaults(server),
  });

  useEffect(() => {
    if (open) form.reset(serverDefaults(server));
  }, [open, server, form]);

  async function onSubmit(values: ServerFormValues) {
    const body = toServerRequest(values);
    const result = server
      ? await mutate(() => api.put<Server>(`/servers/${server.id}`, body), { success: `Serveur ${values.name} mis à jour`, form })
      : await mutate(() => api.post<Server>("/servers", body), { success: `Serveur ${values.name} ajouté`, form });
    if (result.ok) onOpenChange(false);
  }

  const c = form.control;
  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      form={form}
      onSubmit={onSubmit}
      icon={ServerIcon}
      title={server ? `Modifier le serveur ${server.name}` : "Ajouter un serveur"}
      description={`Remplissez les champs ci-dessous pour ${server ? "modifier ce serveur." : "ajouter un serveur à votre infrastructure."}`}
      submitLabel={server ? "Enregistrer" : "Ajouter"}
      className="max-w-[600px]"
    >
      <TextField control={c} name="name" label="Nom du serveur" placeholder="ex : SRV-45" required half />
      <TextField control={c} name="ipAddress" label="Adresse IP" placeholder="ex : 192.168.1.100" required half />
      <TextField control={c} name="operatingSystem" label="Système d'exploitation" placeholder="ex : Ubuntu 22.04" required half />
      <TextField control={c} name="cpuCores" label="Processeur (cœurs)" type="number" required half />
      <TextField control={c} name="ramGb" label="Mémoire RAM (Go)" type="number" required half />
      <SelectField control={c} name="state" label="État" required half options={ALL_STATES.map((s) => ({ value: s, label: STATE_LABELS[s] }))} />
      <TextField control={c} name="brand" label="Marque" placeholder="ex : Dell" required half />
      <TextField control={c} name="model" label="Référence" placeholder="ex : PowerEdge R740" required half />
      <TextField control={c} name="purchaseDate" label="Date d'achat" type="date" />
    </FormDialog>
  );
}
