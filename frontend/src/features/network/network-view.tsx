"use client";

import Link from "next/link";
import { useState } from "react";
import { Filter, Network, Plus, RadioTower, Router, Wifi, type LucideIcon } from "lucide-react";

import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { RowActions } from "@/components/common/row-actions";
import { SearchInput, matchesQuery } from "@/components/common/search-input";
import { StateBadge } from "@/components/common/status-badge";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useApiMutation } from "@/hooks/use-api-mutation";
import { api } from "@/lib/api/client";
import { formatDate, locationLabel } from "@/lib/format";
import { NETWORK_TYPE_LABELS } from "@/lib/labels";
import type { Datacenter, NetworkEquipment, NetworkType, Rack } from "@/lib/types/inventory";
import { NetworkEquipmentFormDialog } from "./network-equipment-form-dialog";
import { EMPTY_FILTERS, NetworkFiltersSheet, type NetworkFilters } from "./network-filters-sheet";

const TYPE_ICONS: Record<NetworkType, LucideIcon> = {
  POINT_ACCES_WIFI: Wifi,
  ROUTEUR: Router,
  SWITCH: Network,
  MODEM: RadioTower,
};

interface Props {
  equipments: NetworkEquipment[];
  datacenters: Datacenter[];
  racks: Rack[];
}

export function NetworkView({ equipments, datacenters, racks }: Props) {
  const mutate = useApiMutation();
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<NetworkFilters>(EMPTY_FILTERS);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [form, setForm] = useState<{ open: boolean; equipment?: NetworkEquipment }>({ open: false });
  const [deleting, setDeleting] = useState<NetworkEquipment | null>(null);

  const list = equipments.filter(
    (e) =>
      matchesQuery(query, e.reference, e.brand, NETWORK_TYPE_LABELS[e.networkType]) &&
      (!filters.type || e.networkType === filters.type) &&
      (!filters.state || e.state === filters.state) &&
      (!filters.datacenterId || String(e.location?.datacenterId) === filters.datacenterId),
  );
  const activeFilters = Object.values(filters).filter(Boolean).length;

  return (
    <>
      <PageHeader icon={Wifi} title="Équipements réseau">
        <SearchInput value={query} onChange={setQuery} placeholder="Rechercher…" className="w-[240px]" />
        <Button variant="outline" onClick={() => setSheetOpen(true)}>
          <Filter />
          Filtres{activeFilters ? ` (${activeFilters})` : ""}
        </Button>
        <Button onClick={() => setForm({ open: true })}>
          <Plus />
          Ajouter
        </Button>
      </PageHeader>

      {list.length === 0 ? (
        <p className="mt-4 text-muted-foreground">Aucun équipement ne correspond aux filtres.</p>
      ) : (
        <div className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-4">
          {list.map((e) => {
            const Icon = TYPE_ICONS[e.networkType];
            return (
              <Card key={e.id} className="flex flex-col gap-2.5 p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-[34px] w-[34px] items-center justify-center rounded-lg bg-brand-soft">
                      <Icon className="h-[18px] w-[18px] text-brand" />
                    </span>
                    <b className="text-sm">{e.reference}</b>
                  </div>
                  <RowActions onEdit={() => setForm({ open: true, equipment: e })} onDelete={() => setDeleting(e)} />
                </div>
                <div className="flex gap-1.5">
                  <Badge variant="warning" className="text-[10.5px] uppercase">
                    {NETWORK_TYPE_LABELS[e.networkType]}
                  </Badge>
                  <StateBadge state={e.state} />
                </div>
                <div className="rounded-[10px] border bg-stone-50 p-2.5 text-xs leading-7">
                  <span className="text-muted-foreground">Marque :</span> {e.brand}
                  <br />
                  <span className="text-muted-foreground">Date d&apos;achat :</span> {formatDate(e.purchaseDate)}
                  <br />
                  <span className="text-muted-foreground">Emplacement :</span>{" "}
                  {e.location ? (
                    <Link href={`/racks/${e.location.rackId}?unit=${e.location.unitPosition}`} className="font-medium text-primary underline">
                      {locationLabel(e.location)}
                    </Link>
                  ) : (
                    "Non affecté"
                  )}
                </div>
                <Badge variant={e.location ? "info" : "danger"} className="self-start">
                  {e.location ? "Affecté" : "Non affecté"}
                </Badge>
              </Card>
            );
          })}
        </div>
      )}

      <NetworkFiltersSheet
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        filters={filters}
        onChange={setFilters}
        datacenters={datacenters}
        resultCount={list.length}
      />
      <NetworkEquipmentFormDialog
        open={form.open}
        onOpenChange={(open) => setForm(open ? form : { open: false })}
        equipment={form.equipment}
        datacenters={datacenters}
        racks={racks}
      />
      {deleting && (
        <ConfirmDialog
          open
          onOpenChange={(open) => !open && setDeleting(null)}
          title={`Supprimer ${deleting.reference} ?`}
          description={
            <>
              L&apos;équipement <b>{deleting.reference}</b> ({NETWORK_TYPE_LABELS[deleting.networkType]}) sera définitivement supprimé.
            </>
          }
          confirmLabel="Supprimer"
          onConfirm={() => mutate(() => api.delete(`/network-equipments/${deleting.id}`), { success: `${deleting.reference} supprimé` })}
        />
      )}
    </>
  );
}
