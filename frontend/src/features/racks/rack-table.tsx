"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Box, Pencil, Trash2 } from "lucide-react";

import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { OccupancyBar } from "@/components/common/occupancy-bar";
import { StateBadge } from "@/components/common/status-badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useApiMutation } from "@/hooks/use-api-mutation";
import { api } from "@/lib/api/client";
import type { Datacenter, Rack } from "@/lib/types/inventory";
import { RackFormDialog } from "./rack-form-dialog";

interface Props {
  racks: Rack[];
  datacenters: Pick<Datacenter, "id" | "name">[];
  /** Afficher la colonne « Centre de données » (masquée dans la fiche d'un datacenter). */
  showDatacenter?: boolean;
}

const iconButton = "inline-flex rounded-md p-1.5 text-stone-600 hover:bg-stone-100 hover:text-foreground";

export function RackTable({ racks, datacenters, showDatacenter = true }: Props) {
  const router = useRouter();
  const mutate = useApiMutation();
  const [editing, setEditing] = useState<Rack | null>(null);
  const [deleting, setDeleting] = useState<Rack | null>(null);

  if (racks.length === 0) return <p className="px-1 py-4 text-muted-foreground">Aucune armoire.</p>;

  async function remove(rack: Rack) {
    await mutate(() => api.delete(`/racks/${rack.id}`), { success: `Armoire ${rack.reference} supprimée` });
  }

  return (
    <>
      <Table className="mt-2">
        <TableHeader>
          <TableRow>
            <TableHead>Référence</TableHead>
            {showDatacenter && <TableHead>Centre de données</TableHead>}
            <TableHead>Température max</TableHead>
            <TableHead>État</TableHead>
            <TableHead>Unités</TableHead>
            <TableHead>Occupation</TableHead>
            <TableHead />
          </TableRow>
        </TableHeader>
        <TableBody>
          {racks.map((r) => (
            <TableRow key={r.id}>
              <TableCell>
                <Link href={`/racks/${r.id}`} className="font-medium text-primary underline">
                  {r.reference}
                </Link>
              </TableCell>
              {showDatacenter && <TableCell>{r.datacenterName}</TableCell>}
              <TableCell>{r.maxTemperature} °C</TableCell>
              <TableCell>
                <StateBadge state={r.state} />
              </TableCell>
              <TableCell>
                {r.usedUnits} / {r.capacityUnits}
              </TableCell>
              <TableCell>
                <OccupancyBar value={r.usedUnits} max={r.capacityUnits} />
              </TableCell>
              <TableCell className="whitespace-nowrap text-right">
                <button type="button" title="Vue 3D" className={iconButton} onClick={() => router.push(`/racks/${r.id}`)}>
                  <Box className="h-[15px] w-[15px]" />
                </button>
                <button type="button" title="Modifier" className={iconButton} onClick={() => setEditing(r)}>
                  <Pencil className="h-[15px] w-[15px]" />
                </button>
                <button type="button" title="Supprimer" className={`${iconButton} hover:bg-[#fef3f2] hover:text-[#b42318]`} onClick={() => setDeleting(r)}>
                  <Trash2 className="h-[15px] w-[15px]" />
                </button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <RackFormDialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)} rack={editing ?? undefined} datacenters={datacenters} />
      {deleting && (
        <ConfirmDialog
          open
          onOpenChange={(o) => !o && setDeleting(null)}
          title={`Supprimer l'armoire ${deleting.reference} ?`}
          description={
            deleting.usedUnits > 0 ? (
              <>
                L&apos;armoire contient <b>{deleting.usedUnits} unités</b> qui seront également supprimées, et leurs équipements seront
                détachés.
              </>
            ) : (
              <>
                L&apos;armoire <b>{deleting.reference}</b> sera définitivement supprimée.
              </>
            )
          }
          confirmLabel="Supprimer"
          onConfirm={() => remove(deleting)}
        />
      )}
    </>
  );
}
