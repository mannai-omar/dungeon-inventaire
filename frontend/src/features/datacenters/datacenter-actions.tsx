"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Pencil, Trash2 } from "lucide-react";

import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { Button } from "@/components/ui/button";
import { useApiMutation } from "@/hooks/use-api-mutation";
import { api } from "@/lib/api/client";
import type { Datacenter } from "@/lib/types/inventory";
import { DatacenterFormDialog } from "./datacenter-form-dialog";

/** Boutons « Modifier » et « Supprimer » de la fiche d'un datacenter. */
export function DatacenterActions({ datacenter }: { datacenter: Datacenter }) {
  const router = useRouter();
  const mutate = useApiMutation();
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function remove() {
    const result = await mutate(() => api.delete(`/datacenters/${datacenter.id}`), {
      success: `Datacenter ${datacenter.name} supprimé`,
      refresh: false,
    });
    if (result.ok) {
      router.push("/datacenters");
      router.refresh();
    }
  }

  return (
    <>
      <Button variant="outline" onClick={() => setEditing(true)}>
        <Pencil />
        Modifier
      </Button>
      <Button variant="outline" className="text-destructive hover:text-destructive" onClick={() => setDeleting(true)}>
        <Trash2 />
        Supprimer
      </Button>

      <DatacenterFormDialog open={editing} onOpenChange={setEditing} datacenter={datacenter} />
      <ConfirmDialog
        open={deleting}
        onOpenChange={setDeleting}
        title={`Supprimer ${datacenter.name} ?`}
        description={
          <>
            Le centre de données <b>{datacenter.name}</b> sera définitivement supprimé.
          </>
        }
        confirmLabel="Supprimer"
        onConfirm={remove}
      />
    </>
  );
}
