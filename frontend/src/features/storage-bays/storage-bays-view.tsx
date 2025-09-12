"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { CheckCircle2, Clock, Database, HardDrive, MapPin, Plus, Unlink } from "lucide-react";

import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { OccupancyBar } from "@/components/common/occupancy-bar";
import { RowActions } from "@/components/common/row-actions";
import { SearchInput, matchesQuery } from "@/components/common/search-input";
import { StatRow } from "@/components/common/stat-card";
import { StateBadge } from "@/components/common/status-badge";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AssignDialog } from "@/features/equipments/assign-dialog";
import { useApiMutation } from "@/hooks/use-api-mutation";
import { api } from "@/lib/api/client";
import { formatDate, locationLabel } from "@/lib/format";
import { raidLabel } from "@/lib/labels";
import type { Datacenter, Rack, StorageBay } from "@/lib/types/inventory";
import { cn } from "@/lib/utils";
import { StorageBayFormDialog } from "./storage-bay-form-dialog";

interface Props {
  bays: StorageBay[];
  datacenters: Datacenter[];
  racks: Rack[];
}

export function StorageBaysView({ bays, datacenters, racks }: Props) {
  const mutate = useApiMutation();
  // Baie mise en évidence lorsqu'on arrive depuis la liste des disques (?highlight=id).
  const highlighted = Number(useSearchParams().get("highlight")) || null;
  const [query, setQuery] = useState("");
  const [form, setForm] = useState<{ open: boolean; bay?: StorageBay }>({ open: false });
  const [deleting, setDeleting] = useState<StorageBay | null>(null);
  const [assigning, setAssigning] = useState<StorageBay | null>(null);
  const [detaching, setDetaching] = useState<StorageBay | null>(null);

  const list = bays.filter((b) => matchesQuery(query, b.reference, b.brand));
  const used = bays.reduce((sum, b) => sum + b.usedDisks, 0);
  const capacity = bays.reduce((sum, b) => sum + b.maxDisks, 0);

  return (
    <>
      <PageHeader icon={Database} title="Baies de stockage">
        <Button onClick={() => setForm({ open: true })}>
          <Plus />
          Ajouter une baie
        </Button>
      </PageHeader>

      <StatRow
        stats={[
          { label: "Total baies", value: bays.length, icon: Database },
          { label: "En service", value: bays.filter((b) => b.state === "EN_SERVICE").length, icon: CheckCircle2, color: "#067647" },
          {
            label: "En attente / maintenance",
            value: bays.filter((b) => ["EN_MAINTENANCE", "EN_ATTENTE_DE_CONFIGURATION", "EN_ATTENTE_DE_TESTS"].includes(b.state)).length,
            icon: Clock,
            color: "#e8701a",
          },
          { label: "Disques utilisés", value: `${used} / ${capacity}`, icon: HardDrive, color: "#3538cd" },
        ]}
      />

      <Card className="px-4 py-3.5">
        <div className="flex items-center justify-between gap-3">
          <SearchInput value={query} onChange={setQuery} placeholder="Rechercher par référence ou marque…" />
          <span className="text-muted-foreground">
            {list.length} baie{list.length > 1 ? "s" : ""}
          </span>
        </div>
        <Table className="mt-2">
          <TableHeader>
            <TableRow>
              <TableHead>Référence</TableHead>
              <TableHead>Marque</TableHead>
              <TableHead>Date d&apos;achat</TableHead>
              <TableHead>RAID</TableHead>
              <TableHead>État</TableHead>
              <TableHead>Interfaces</TableHead>
              <TableHead>Disques</TableHead>
              <TableHead>Occupation</TableHead>
              <TableHead>Emplacement</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {list.map((b) => (
              <TableRow key={b.id} className={cn(highlighted === b.id && "[&>td]:bg-brand-soft")}>
                <TableCell className="font-semibold">{b.reference}</TableCell>
                <TableCell>{b.brand}</TableCell>
                <TableCell>{formatDate(b.purchaseDate)}</TableCell>
                <TableCell>{raidLabel(b.raidLevel)}</TableCell>
                <TableCell>
                  <StateBadge state={b.state} />
                </TableCell>
                <TableCell>{b.interfaces}</TableCell>
                <TableCell>
                  {b.usedDisks} / {b.maxDisks}
                </TableCell>
                <TableCell>
                  <OccupancyBar value={b.usedDisks} max={b.maxDisks} />
                </TableCell>
                <TableCell>
                  {b.location ? (
                    <Link href={`/racks/${b.location.rackId}?unit=${b.location.unitPosition}`} className="font-medium text-primary underline">
                      {locationLabel(b.location)}
                    </Link>
                  ) : (
                    <span className="text-muted-foreground">Non affectée</span>
                  )}
                </TableCell>
                <TableCell className="text-right">
                  <RowActions onEdit={() => setForm({ open: true, bay: b })} onDelete={() => setDeleting(b)}>
                    {b.location ? (
                      <Button variant="outline" size="sm" onClick={() => setDetaching(b)}>
                        <Unlink />
                        Détacher
                      </Button>
                    ) : (
                      <Button size="sm" onClick={() => setAssigning(b)}>
                        <MapPin />
                        Affecter
                      </Button>
                    )}
                  </RowActions>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {list.length === 0 && <p className="py-6 text-center text-muted-foreground">Aucune baie de stockage.</p>}
      </Card>

      <StorageBayFormDialog open={form.open} onOpenChange={(open) => setForm(open ? form : { open: false })} bay={form.bay} />
      {assigning && (
        <AssignDialog
          open
          onOpenChange={(open) => !open && setAssigning(null)}
          equipmentId={assigning.id}
          label={`baie ${assigning.reference}`}
          specs={`${assigning.brand} · ${raidLabel(assigning.raidLevel)} · ${assigning.maxDisks} emplacements`}
          datacenters={datacenters}
          racks={racks}
        />
      )}
      {detaching?.location && (
        <ConfirmDialog
          open
          danger={false}
          onOpenChange={(open) => !open && setDetaching(null)}
          title={`Détacher la baie ${detaching.reference} ?`}
          description={
            <>
              La baie sera retirée de l&apos;unité <b>{detaching.location.unitReference}</b> de l&apos;armoire{" "}
              <b>{detaching.location.rackReference}</b>.
            </>
          }
          confirmLabel="Détacher"
          onConfirm={() => mutate(() => api.delete(`/equipments/${detaching.id}/unit`), { success: `Baie ${detaching.reference} détachée` })}
        />
      )}
      {deleting && (
        <ConfirmDialog
          open
          onOpenChange={(open) => !open && setDeleting(null)}
          title={`Supprimer la baie ${deleting.reference} ?`}
          description={
            <>
              La baie <b>{deleting.reference}</b> sera supprimée.
              {deleting.usedDisks > 0 && (
                <>
                  {" "}
                  Ses <b>{deleting.usedDisks} disques</b> seront dissociés.
                </>
              )}
            </>
          }
          confirmLabel="Supprimer"
          onConfirm={() => mutate(() => api.delete(`/storage-bays/${deleting.id}`), { success: `Baie ${deleting.reference} supprimée` })}
        />
      )}
    </>
  );
}
