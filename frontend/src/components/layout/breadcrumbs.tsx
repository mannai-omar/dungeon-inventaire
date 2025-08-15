"use client";

import Link from "next/link";
import { createContext, useContext, useEffect, useState } from "react";
import { usePathname } from "next/navigation";

import { sectionLabel } from "@/lib/navigation";

export interface Crumb {
  label: string;
  href?: string;
}

const BreadcrumbContext = createContext<{ crumbs: Crumb[] | null; setCrumbs: (c: Crumb[] | null) => void } | null>(null);

export function BreadcrumbProvider({ children }: { children: React.ReactNode }) {
  const [crumbs, setCrumbs] = useState<Crumb[] | null>(null);
  return <BreadcrumbContext.Provider value={{ crumbs, setCrumbs }}>{children}</BreadcrumbContext.Provider>;
}

/**
 * Déclare un fil d'Ariane détaillé depuis une page (ex. Armoires › ARM-12 › U026).
 * Sans déclaration, le fil d'Ariane est déduit de la navigation.
 */
export function SetBreadcrumb({ items }: { items: Crumb[] }) {
  const ctx = useContext(BreadcrumbContext);
  const key = JSON.stringify(items);
  useEffect(() => {
    ctx?.setCrumbs(JSON.parse(key) as Crumb[]);
    return () => ctx?.setCrumbs(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return null;
}

export function Breadcrumbs() {
  const ctx = useContext(BreadcrumbContext);
  const pathname = usePathname();
  const items: Crumb[] = ctx?.crumbs ?? [{ label: sectionLabel(pathname) ?? "Accueil" }];

  return (
    <nav aria-label="Fil d'Ariane" className="flex items-center gap-1.5 text-[13px] text-muted-foreground">
      <span>Dungeon</span>
      {items.map((c, i) => (
        <span key={`${c.label}-${i}`} className="flex items-center gap-1.5">
          <span aria-hidden>›</span>
          {c.href && i < items.length - 1 ? (
            <Link href={c.href} className="hover:underline">
              {c.label}
            </Link>
          ) : (
            <span className={i === items.length - 1 ? "font-medium text-foreground" : undefined}>{c.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}
