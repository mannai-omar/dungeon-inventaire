"use client";

import Link from "next/link";
import { useState } from "react";
import { HardDrive, Link2, Plus, Unlink, Zap } from "lucide-react";

import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { FilterSelect } from "@/components/common/filter-select";
import { OccupancyBar } from "@/components/common/occupancy-bar";
import { RowActions } from "@/components/common/row-actions";
import { SearchInput, matchesQuery } from "@/components/common/search-input";
import { StatRow } from "@/components/common/stat-card";
import { StateBadge } from "@/components/common/status-badge";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useApiMutation } from "@/hooks/use-api-mutation";
import { api } from "@/lib/api/client";
import { formatCapacity, formatSpeed } from "@/lib/format";
import { DISK_TYPES, DISK_TYPE_LABELS } from "@/lib/labels";
import type { Disk, StorageBay } from "@/lib/types/inventory";
import { AttachDiskDialog } from "./attach-disk-dialog";
import { DiskFormDialog } from "./disk-form-dialog";

export function DisksView({ disks, bays }: { disks: Disk[]; bays: StorageBay[] }) {
  const mutate = useApiMutation();
  const [query, setQuery] = useState("");
  const [type, setType] = useState("");
  const [form, setForm] = useState<{ open: boolean; disk?: Disk }>({ open: false });
  const [attaching, setAttaching] = useState<Disk | null>(null);
  const [detaching, setDetaching] = useState<Disk | null>(null);
  const [deleting, setDeleting] = useState<Disk | null>(null);

  const list = disks.filter((d) => matchesQuery(query, d.reference, d.diskType) && (!type || d.diskType === type));
  const detachingBay = detaching ? bays.find((b) => b.id === detaching.storageBayId) : undefined;

  return (
    <>
      <PageHeader icon={HardDrive} title="Disques">
        <Button onClick={() => setForm({ open: true })}>
          <Plus />
          Ajouter un disque
        </Button>
      </PageHeader>

      <StatRow
        stats={[
          { label: "Total disques", value: disks.length, icon: HardDrive },
          { label: "SSD", value: disks.filter((d) => d.diskType === "SSD").length, icon: Zap, color: "#3538cd" },
          { label: "HDD / hybride", value: disks.filter((d) => d.diskType !== "SSD").length, icon: HardDrive, color: "#57534e" },
          { label: "Associés à une baie", value: disks.filter((d) => d.storageBayId).length, icon: Link2, color: "#067647" },
        ]}
      />

      <Card className="px-4 py-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <SearchInput value={query} onChange={setQuery} placeholder="Rechercher un disque…" className="w-[280px]" />
            <FilterSelect value={type} onChange={setType} allLabel="Tous les types" options={DISK_TYPES.map((t) => ({ value: t, label: DISK_TYPE_LABELS[t] }))} />
          </div>
          <span className="text-muted-foreground">
            {list.length} disque{list.length > 1 ? "s" : ""}
          </span>
        </div>
        <Table className="mt-2">
          <TableHeader>
            <TableRow>
              <TableHead>Référence</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Capacité</TableHead>
              <TableHead>Vitesse</TableHead>
              <TableHead>État</TableHead>
              <TableHead>Baie associée</TableHead>
              <TableHead>Santé</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {list.map((d) => (
              <TableRow key={d.id}>
                <TableCell className="font-semibold">{d.reference}</TableCell>
                <TableCell>
                  <Badge>{DISK_TYPE_LABELS[d.diskType]}</Badge>
                </TableCell>
                <TableCell>{formatCapacity(d.capacityGb)}</TableCell>
                <TableCell>{formatSpeed(d.speedMbps)}</TableCell>
                <TableCell>
                  <StateBadge state={d.state} />
                </TableCell>
                <TableCell>
                  {d.storageBayId ? (
                    <Link href={`/equipments/storage-bays?highlight=${d.storageBayId}`} className="font-medium text-primary underline">
                      {d.storageBayReference}
                    </Link>
                  ) : (
                    <span className="text-muted-foreground">Non associé</span>
                  )}
                </TableCell>
                <TableCell>
                  <OccupancyBar value={d.health} max={100} color={d.health > 80 ? "#16a34a" : d.health > 50 ? "#e8701a" : "#dc2626"} />
                </TableCell>
                <TableCell className="text-right">
                  <RowActions onEdit={() => setForm({ open: true, disk: d })} onDelete={() => setDeleting(d)}>
                    {d.storageBayId ? (
                      <Button variant="outline" size="sm" onClick={() => setDetaching(d)}>
                        <Unlink />
                        Désaffecter
                      </Button>
                    ) : (
                      <Button size="sm" onClick={() => setAttaching(d)}>
                        <Link2 />
                        Associer
                      </Button>
                    )}
                  </RowActions>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {list.length === 0 && <p className="py-6 text-center text-muted-foreground">Aucun disque.</p>}
      </Card>

      <DiskFormDialog open={form.open} onOpenChange={(open) => setForm(open ? form : { open: false })} disk={form.disk} bays={bays} />
      <AttachDiskDialog disk={attaching} bays={bays} onOpenChange={(open) => !open && setAttaching(null)} />
      {detaching && (
        <ConfirmDialog
          open
          danger={false}
          onOpenChange={(open) => !open && setDetaching(null)}
          title={`Désaffecter le disque ${detaching.reference} ?`}
          description={
            <>
              Le disque sera dissocié de la baie <b>{detaching.storageBayReference}</b>.
              {detachingBay && (
                <>
                  {" "}
                  La capacité disponible de la baie sera mise à jour ({detachingBay.maxDisks - detachingBay.usedDisks + 1} / {detachingBay.maxDisks}{" "}
                  emplacements libres).
                </>
              )}
            </>
          }
          confirmLabel="Désaffecter"
          onConfirm={() => mutate(() => api.delete(`/disks/${detaching.id}/bay`), { success: `Disque ${detaching.reference} désaffecté` })}
        />
      )}
      {deleting && (
        <ConfirmDialog
          open
          onOpenChange={(open) => !open && setDeleting(null)}
          title={`Supprimer le disque ${deleting.reference} ?`}
          description={
            <>
              Le disque <b>{deleting.reference}</b> sera définitivement supprimé. Cette action est irréversible.
            </>
          }
          confirmLabel="Supprimer"
          onConfirm={() => mutate(() => api.delete(`/disks/${deleting.id}`), { success: `Disque ${deleting.reference} supprimé` })}
        />
      )}
    </>
  );
}
