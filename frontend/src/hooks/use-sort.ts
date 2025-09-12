"use client";

import { useMemo, useState } from "react";

export interface SortState<K extends string> {
  key: K;
  direction: 1 | -1;
}

/** Tri client d'une liste sur une colonne ; un second clic inverse le sens. */
export function useSort<T>(items: T[], initialKey: Extract<keyof T, string>) {
  type Key = Extract<keyof T, string>;
  const [sort, setSort] = useState<SortState<Key>>({ key: initialKey, direction: 1 });

  const sorted = useMemo(() => {
    const collator = new Intl.Collator("fr", { numeric: true });
    return [...items].sort((a, b) => {
      const x = a[sort.key];
      const y = b[sort.key];
      const diff = typeof x === "number" && typeof y === "number" ? x - y : collator.compare(String(x ?? ""), String(y ?? ""));
      return diff * sort.direction;
    });
  }, [items, sort]);

  const toggle = (key: Key) =>
    setSort((current) => (current.key === key ? { key, direction: current.direction === 1 ? -1 : 1 } : { key, direction: 1 }));

  return { sorted, sort, toggle };
}
