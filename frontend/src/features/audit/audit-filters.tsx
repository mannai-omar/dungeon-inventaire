"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { RotateCcw, X } from "lucide-react";

import { FilterSelect } from "@/components/common/filter-select";
import { SearchInput } from "@/components/common/search-input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatDate } from "@/lib/format";
import { AUDIT_ACTIONS, AUDIT_MODULE_LABELS } from "@/lib/labels";
import type { AuditFacets, AuditFilters as Filters } from "@/lib/types/audit";

const FILTER_KEYS = ["actor", "action", "module", "from", "to"] as const;

/**
 * Filtres du journal d'audit. Ils sont reflétés dans l'URL : la page est rendue
 * côté serveur avec les filtres, et le lien peut être partagé.
 */
export function AuditFilters({ filters, facets }: { filters: Filters; facets: AuditFacets }) {
  const router = useRouter();
  const pathname = usePathname();
  const [, startTransition] = useTransition();
  const [query, setQuery] = useState(filters.q ?? "");

  function navigate(next: Filters) {
    const params = new URLSearchParams();
    for (const [k, v] of Object.entries(next)) if (v) params.set(k, v);
    const qs = params.toString();
    startTransition(() => router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false }));
  }

  /** Toute modification de filtre ramène à la première page. */
  const update = (patch: Partial<Filters>) => navigate({ ...filters, ...patch, page: undefined });

  // Recherche plein texte avec un léger délai pour éviter une requête par frappe.
  useEffect(() => {
    if ((filters.q ?? "") === query) return;
    const timer = setTimeout(() => update({ q: query || undefined }), 350);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  const active = FILTER_KEYS.filter((k) => filters[k]);
  const label = (k: (typeof FILTER_KEYS)[number], v: string) =>
    k === "from" ? `du ${formatDate(v)}` : k === "to" ? `au ${formatDate(v)}` : k === "module" ? AUDIT_MODULE_LABELS[v as keyof typeof AUDIT_MODULE_LABELS] ?? v : v;

  return (
    <>
      <Card className="mb-3 grid grid-cols-2 items-end gap-3 px-4 py-3.5 lg:grid-cols-[repeat(5,1fr)_auto]">
        <div>
          <Label className="mb-1.5 block">Utilisateur</Label>
          <FilterSelect className="w-full" value={filters.actor ?? ""} onChange={(actor) => update({ actor })} allLabel="Tous" options={facets.actors.map((a) => ({ value: a, label: a }))} />
        </div>
        <div>
          <Label className="mb-1.5 block">Type d&apos;action</Label>
          <FilterSelect className="w-full" value={filters.action ?? ""} onChange={(action) => update({ action })} allLabel="Toutes" options={AUDIT_ACTIONS.map((a) => ({ value: a, label: a }))} />
        </div>
        <div>
          <Label className="mb-1.5 block">Module</Label>
          <FilterSelect
            className="w-full"
            value={filters.module ?? ""}
            onChange={(module) => update({ module })}
            allLabel="Tous les modules"
            options={facets.modules.map((m) => ({ value: m, label: AUDIT_MODULE_LABELS[m] }))}
          />
        </div>
        <div>
          <Label htmlFor="audit-from" className="mb-1.5 block">
            Du
          </Label>
          <Input id="audit-from" type="date" value={filters.from ?? ""} max={filters.to} onChange={(e) => update({ from: e.target.value })} />
        </div>
        <div>
          <Label htmlFor="audit-to" className="mb-1.5 block">
            Au
          </Label>
          <Input id="audit-to" type="date" value={filters.to ?? ""} min={filters.from} onChange={(e) => update({ to: e.target.value })} />
        </div>
        <Button
          variant="outline"
          size="icon"
          className="h-9 w-9"
          title="Réinitialiser"
          onClick={() => {
            setQuery("");
            navigate({});
          }}
        >
          <RotateCcw />
        </Button>
      </Card>

      {active.length > 0 && (
        <div className="mb-2.5 flex flex-wrap items-center gap-2">
          <span className="text-muted-foreground">Filtres actifs :</span>
          {active.map((k) => (
            <button key={k} type="button" onClick={() => update({ [k]: undefined })}>
              <Badge variant="info">
                {label(k, filters[k]!)}
                <X />
              </Badge>
            </button>
          ))}
        </div>
      )}

      <SearchInput value={query} onChange={setQuery} placeholder="Rechercher dans les logs…" />
    </>
  );
}
