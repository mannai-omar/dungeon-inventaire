"use client";

import { ArrowDown, ArrowUp } from "lucide-react";

import { TableHead } from "@/components/ui/table";
import type { SortState } from "@/hooks/use-sort";

interface Props<K extends string> {
  column: K;
  sort: SortState<K>;
  onSort: (key: K) => void;
  children: React.ReactNode;
}

/** En-tête de colonne cliquable pour trier le tableau. */
export function SortableHead<K extends string>({ column, sort, onSort, children }: Props<K>) {
  const active = sort.key === column;
  return (
    <TableHead aria-sort={active ? (sort.direction === 1 ? "ascending" : "descending") : "none"}>
      <button type="button" onClick={() => onSort(column)} className="inline-flex items-center gap-1 hover:text-foreground">
        {children}
        {active && (sort.direction === 1 ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />)}
      </button>
    </TableHead>
  );
}
