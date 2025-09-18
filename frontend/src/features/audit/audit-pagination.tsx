import Link from "next/link";

import { Button } from "@/components/ui/button";
import type { AuditFilters } from "@/lib/types/audit";
import { cn } from "@/lib/utils";

interface Props {
  filters: AuditFilters;
  /** Page courante, à partir de 1. */
  page: number;
  totalPages: number;
  totalElements: number;
}

function href(filters: AuditFilters, page: number) {
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries({ ...filters, page: page > 1 ? String(page) : undefined })) if (v) params.set(k, v);
  const qs = params.toString();
  return qs ? `/audit?${qs}` : "/audit";
}

/** Pagination serveur du journal (liens, sans JavaScript). */
export function AuditPagination({ filters, page, totalPages, totalElements }: Props) {
  const pages = Math.max(1, totalPages);
  const visible = Array.from({ length: pages }, (_, i) => i + 1).filter((p) => p === 1 || p === pages || Math.abs(p - page) <= 2);

  return (
    <div className="flex items-center justify-between px-1 pt-3 text-xs text-muted-foreground">
      <span>
        Page {page} sur {pages} · {totalElements} entrée{totalElements > 1 ? "s" : ""}
      </span>
      <nav className="flex items-center gap-1.5" aria-label="Pagination">
        <Button asChild variant="outline" size="sm" className={cn(page <= 1 && "pointer-events-none opacity-50")}>
          <Link href={href(filters, page - 1)} aria-disabled={page <= 1}>
            Précédent
          </Link>
        </Button>
        {visible.map((p, i) => (
          <span key={p} className="flex items-center gap-1.5">
            {i > 0 && p - visible[i - 1]! > 1 && <span>…</span>}
            <Button asChild size="sm" variant={p === page ? "default" : "outline"}>
              <Link href={href(filters, p)} aria-current={p === page ? "page" : undefined}>
                {p}
              </Link>
            </Button>
          </span>
        ))}
        <Button asChild variant="outline" size="sm" className={cn(page >= pages && "pointer-events-none opacity-50")}>
          <Link href={href(filters, page + 1)} aria-disabled={page >= pages}>
            Suivant
          </Link>
        </Button>
      </nav>
    </div>
  );
}
