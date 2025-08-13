"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { LogOut, Monitor } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { api } from "@/lib/api/client";
import { errorMessage } from "@/lib/api/errors";
import { LOGOUT_PATH } from "@/lib/auth/config";
import { formatRelative } from "@/lib/format";
import type { AdminSessionInfo } from "@/lib/types/admin";

export function SessionsCard({ sessions }: { sessions: AdminSessionInfo[] }) {
  const router = useRouter();
  const [pendingId, setPendingId] = useState<string | null>(null);

  async function revoke(session: AdminSessionInfo) {
    setPendingId(session.id);
    try {
      await api.delete(`/auth/sessions/${session.id}`);
      toast.success("Session révoquée", { description: session.device });
      router.refresh();
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setPendingId(null);
    }
  }

  return (
    <Card className="flex-1">
      <CardHeader>
        <CardTitle>Sessions actives</CardTitle>
        <CardDescription>Détectées à partir de l&apos;en-tête User-Agent</CardDescription>
      </CardHeader>
      <CardContent>
        {sessions.length === 0 && <p className="py-3 text-muted-foreground">Aucune session active.</p>}
        {sessions.map((s) => (
          <div key={s.id} className="flex items-center justify-between border-t py-3">
            <div className="flex items-center gap-3">
              <Monitor className="h-[18px] w-[18px] text-stone-500" />
              <div>
                <b>{s.device}</b>
                <div className="text-xs text-muted-foreground">
                  {s.current ? "Session actuelle" : `Active ${formatRelative(s.lastSeenAt)}`}
                  {s.ipAddress ? ` · ${s.ipAddress}` : ""}
                </div>
              </div>
            </div>
            {s.current ? (
              <Badge variant="success">Active</Badge>
            ) : (
              <Button variant="outline" size="sm" disabled={pendingId === s.id} onClick={() => revoke(s)}>
                Révoquer
              </Button>
            )}
          </div>
        ))}
        <Button asChild variant="outline" className="mt-4 text-destructive hover:text-destructive">
          <a href={LOGOUT_PATH}>
            <LogOut />
            Se déconnecter
          </a>
        </Button>
      </CardContent>
    </Card>
  );
}
