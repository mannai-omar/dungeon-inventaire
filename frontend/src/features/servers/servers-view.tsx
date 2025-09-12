"use client";

import Link from "next/link";
import { useState } from "react";
import { CheckCircle2, Clock, MapPin, Plus, Server as ServerIcon, TriangleAlert } from "lucide-react";

import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { FilterSelect } from "@/components/common/filter-select";
import { RowActions } from "@/components/common/row-actions";
import { SearchInput, matchesQuery } from "@/components/common/search-input";
import { SortableHead } from "@/components/common/sortable-head";
import { StatRow } from "@/components/common/stat-card";
import { StateBadge } from "@/components/common/status-badge";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useApiMutation } from "@/hooks/use-api-mutation";
import { useSort } from "@/hooks/use-sort";
import { api } from "@/lib/api/client";
import { locationLabel } from "@/lib/format";
import { ALL_STATES, STATE_LABELS } from "@/lib/labels";
import type { Datacenter, Rack, Server } from "@/lib/types/inventory";
import { AssignDialog } from "@/features/equipments/assign-dialog";
import { AssignmentDetailDialog } from "./assignment-detail-dialog";
import { ServerFormDialog } from "./server-form-dialog";

interface Props {
  servers: Server[];
  datacenters: Datacenter[];
  racks: Rack[];
}

export function ServersView({ servers, datacenters, racks }: Props) {
  const mutate = useApiMutation();
  const [query, setQuery] = useState("");
  const [state, setState] = useState("");
  const [form, setForm] = useState<{ open: boolean; server?: Server }>({ open: false });
  const [deleting, setDeleting] = useState<Server | null>(null);
  const [assigning, setAssigning] = useState<Server | null>(null);
  const [assignment, setAssignment] = useState<Server | null>(null);

  const filtered = servers.filter((s) => matchesQuery(query, s.name, s.ipAddress, s.operatingSystem) && (!state || s.state === state));
  const { sorted, sort, toggle } = useSort(filtered, "name");

  const inService = servers.filter((s) => s.state === "EN_SERVICE").length;
  const pending = servers.filter((s) => ["EN_MAINTENANCE", "EN_ATTENTE_DE_CONFIGURATION", "EN_ATTENTE_DE_TESTS"].includes(s.state)).length;
  const unassigned = servers.filter((s) => !s.attached).length;

  return (
    <>
      <PageHeader icon={ServerIcon} title="Serveurs">
        <Button onClick={() => setForm({ open: true })}>
          <Plus />
          Ajouter un serveur
        </Button>
      </PageHeader>

      <StatRow
        stats={[
          { label: "Total serveurs", value: servers.length, icon: ServerIcon },
          { label: "En service", value: inService, icon: CheckCircle2, color: "#067647" },
          { label: "En attente / maintenance", value: pending, icon: Clock, color: "#e8701a" },
          { label: "Non affectés", value: unassigned, icon: TriangleAlert, color: "#b42318" },
        ]}
      />

      <Card className="px-4 py-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <SearchInput value={query} onChange={setQuery} placeholder="Rechercher par nom, IP ou système…" />
            <FilterSelect value={state} onChange={setState} allLabel="Tous les états" options={ALL_STATES.map((s) => ({ value: s, label: STATE_LABELS[s] }))} />
          </div>
          <span className="text-muted-foreground">
            {sorted.length} serveur{sorted.length > 1 ? "s" : ""}
          </span>
        </div>

        <Table className="mt-2">
          <TableHeader>
            <TableRow>
              <SortableHead column="name" sort={sort} onSort={toggle}>Nom</SortableHead>
              <SortableHead column="ipAddress" sort={sort} onSort={toggle}>Adresse IP</SortableHead>
              <TableHead>Système</TableHead>
              <SortableHead column="cpuCores" sort={sort} onSort={toggle}>CPU</SortableHead>
              <SortableHead column="ramGb" sort={sort} onSort={toggle}>RAM (Go)</SortableHead>
              <TableHead>État</TableHead>
              <TableHead>Disponibilité</TableHead>
              <TableHead>Emplacement</TableHead>
              <TableHead>Marque</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {sorted.map((s) => (
              <TableRow key={s.id}>
                <TableCell className="font-semibold">{s.name}</TableCell>
                <TableCell>{s.ipAddress}</TableCell>
                <TableCell>{s.operatingSystem}</TableCell>
                <TableCell>{s.cpuCores}</TableCell>
                <TableCell>{s.ramGb}</TableCell>
                <TableCell>
                  <StateBadge state={s.state} />
                </TableCell>
                <TableCell>{s.location ? <Badge variant="info">Affecté</Badge> : <Badge variant="danger">Non affecté</Badge>}</TableCell>
                <TableCell>
                  {s.location ? (
                    <Link href={`/racks/${s.location.rackId}?unit=${s.location.unitPosition}`} className="font-medium text-primary underline">
                      {locationLabel(s.location)}
                    </Link>
                  ) : (
                    "—"
                  )}
                </TableCell>
                <TableCell>{s.brand}</TableCell>
                <TableCell className="text-right">
                  <RowActions onEdit={() => setForm({ open: true, server: s })} onDelete={() => setDeleting(s)}>
                    {s.location ? (
                      <Button variant="outline" size="sm" onClick={() => setAssignment(s)}>
                        <MapPin />
                        Affectation
                      </Button>
                    ) : (
                      <Button size="sm" onClick={() => setAssigning(s)}>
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
        {sorted.length === 0 && <p className="py-6 text-center text-muted-foreground">Aucun serveur ne correspond aux filtres.</p>}
      </Card>

      {assigning && (
        <AssignDialog
          open
          onOpenChange={(open) => !open && setAssigning(null)}
          equipmentId={assigning.id}
          label={`serveur ${assigning.name}`}
          specs={`${assigning.ipAddress} · ${assigning.operatingSystem} · ${assigning.cpuCores} cœurs · ${assigning.ramGb} Go`}
          datacenters={datacenters}
          racks={racks}
        />
      )}
      <AssignmentDetailDialog server={assignment} onOpenChange={(open) => !open && setAssignment(null)} />
      <ServerFormDialog open={form.open} onOpenChange={(open) => setForm(open ? form : { open: false })} server={form.server} />
      {deleting && (
        <ConfirmDialog
          open
          onOpenChange={(open) => !open && setDeleting(null)}
          title={`Supprimer le serveur ${deleting.name} ?`}
          description={
            <>
              Le serveur <b>{deleting.name}</b> ({deleting.ipAddress}) sera définitivement supprimé
              {deleting.attached ? " et son unité libérée" : ""}.
            </>
          }
          confirmLabel="Supprimer"
          onConfirm={() => mutate(() => api.delete(`/servers/${deleting.id}`), { success: `Serveur ${deleting.name} supprimé` })}
        />
      )}
    </>
  );
}
