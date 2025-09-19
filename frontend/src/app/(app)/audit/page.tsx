import type { Metadata } from "next";
import { FileText, Pencil, Plus, Trash2, Zap } from "lucide-react";

import { StatRow } from "@/components/common/stat-card";
import { UserAvatar } from "@/components/common/user-avatar";
import { PageContainer, PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AuditFilters } from "@/features/audit/audit-filters";
import { AuditPagination } from "@/features/audit/audit-pagination";
import { apiGet } from "@/lib/api/server";
import { formatDateTime } from "@/lib/format";
import { AUDIT_ACTION_VARIANTS, AUDIT_MODULE_LABELS } from "@/lib/labels";
import type { AuditFacets, AuditFilters as Filters, AuditLog, AuditSummary, Page } from "@/lib/types/audit";

export const metadata: Metadata = { title: "Journal d'audit" };

const PAGE_SIZE = 10;
const FILTER_KEYS = ["actor", "action", "module", "from", "to", "q"] as const;

export default async function AuditPage({ searchParams }: { searchParams: Record<string, string | undefined> }) {
  const filters: Filters = {};
  for (const k of FILTER_KEYS) if (searchParams[k]) filters[k] = searchParams[k];
  const page = Math.max(1, Number(searchParams.page) || 1);

  const query = new URLSearchParams({ ...filters, page: String(page - 1), size: String(PAGE_SIZE), sort: "occurredAt,desc" } as Record<string, string>);
  const [logs, summary, facets] = await Promise.all([
    apiGet<Page<AuditLog>>(`/api/audit-logs?${query}`),
    apiGet<AuditSummary>("/api/audit-logs/summary"),
    apiGet<AuditFacets>("/api/audit-logs/facets"),
  ]);

  return (
    <PageContainer>
      <PageHeader icon={FileText} title="Journal d'audit">
        <span className="text-muted-foreground">{summary.total} entrées au total</span>
      </PageHeader>

      <StatRow
        stats={[
          { label: "Actions aujourd'hui", value: summary.today, icon: Zap },
          { label: "Créations", value: summary.createdToday, icon: Plus, color: "#067647" },
          { label: "Modifications", value: summary.updatedToday, icon: Pencil, color: "#3538cd" },
          { label: "Suppressions", value: summary.deletedToday, icon: Trash2, color: "#b42318" },
        ]}
      />

      <AuditFilters filters={{ ...filters, page: page > 1 ? String(page) : undefined }} facets={facets} />

      <Card className="mt-3 px-4 py-3.5">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date et heure</TableHead>
              <TableHead>Utilisateur</TableHead>
              <TableHead>Action</TableHead>
              <TableHead>Module</TableHead>
              <TableHead>Élément concerné</TableHead>
              <TableHead>Requête</TableHead>
              <TableHead>Résultat</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {logs.content.map((log) => (
              <TableRow key={log.id}>
                <TableCell className="whitespace-nowrap">{formatDateTime(log.occurredAt)}</TableCell>
                <TableCell>
                  <span className="flex items-center gap-2">
                    <UserAvatar name={log.actorName} className="h-6 w-6 text-[10px]" />
                    {log.actorName}
                  </span>
                </TableCell>
                <TableCell>
                  <Badge variant={AUDIT_ACTION_VARIANTS[log.action]}>{log.action}</Badge>
                </TableCell>
                <TableCell>{AUDIT_MODULE_LABELS[log.module]}</TableCell>
                <TableCell>{log.targetLabel}</TableCell>
                <TableCell className="font-mono text-[11.5px] text-muted-foreground">{log.endpoint ?? "—"}</TableCell>
                <TableCell>
                  <Badge variant={log.success ? "success" : "danger"}>{log.success ? "Succès" : "Échec"}</Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {logs.content.length === 0 && <p className="py-6 text-center text-muted-foreground">Aucun log ne correspond aux filtres.</p>}
        <AuditPagination filters={filters} page={page} totalPages={logs.totalPages} totalElements={logs.totalElements} />
      </Card>
    </PageContainer>
  );
}
