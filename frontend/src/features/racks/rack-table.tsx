"use client";

import Link from "next/link";
import { Box } from "lucide-react";

import { OccupancyBar } from "@/components/common/occupancy-bar";
import { StateBadge } from "@/components/common/status-badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { Rack } from "@/lib/types/inventory";

interface Props {
  racks: Rack[];
  /** Afficher la colonne « Centre de données » (masquée dans la fiche d'un datacenter). */
  showDatacenter?: boolean;
}

export function RackTable({ racks, showDatacenter = true }: Props) {
  if (racks.length === 0) return <p className="px-1 py-4 text-muted-foreground">Aucune armoire.</p>;

  return (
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
              <Link href={`/racks/${r.id}`} title="Vue 3D" className="inline-flex rounded-md p-1.5 text-stone-600 hover:bg-stone-100">
                <Box className="h-[15px] w-[15px]" />
              </Link>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
