"use client";

import Link from "next/link";
import { useState } from "react";
import { Box, CheckCircle2, MapPin } from "lucide-react";

import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useApiMutation } from "@/hooks/use-api-mutation";
import { api } from "@/lib/api/client";
import { formatDate } from "@/lib/format";
import type { Server } from "@/lib/types/inventory";

interface Props {
  server: Server | null;
  onOpenChange: (open: boolean) => void;
}

/** Détails de l'affectation d'un serveur, avec accès à la vue 3D et détachement. */
export function AssignmentDetailDialog({ server, onOpenChange }: Props) {
  const mutate = useApiMutation();
  const [detaching, setDetaching] = useState(false);
  const location = server?.location;

  async function detach() {
    if (!server) return;
    const result = await mutate(() => api.delete(`/equipments/${server.id}/unit`), { success: `Serveur ${server.name} détaché` });
    if (result.ok) onOpenChange(false);
  }

  return (
    <>
      <Dialog open={!!server && !!location} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-[500px]">
          <DialogHeader>
            <DialogTitle>
              <MapPin />
              Serveur {server?.name}
            </DialogTitle>
            <DialogDescription>Détails de l&apos;affectation</DialogDescription>
          </DialogHeader>
          {server && location && (
            <>
              <div className="flex items-center gap-2 rounded-lg border border-[#abefc6] bg-[#ecfdf3] p-3 font-semibold text-[#067647]">
                <CheckCircle2 className="h-4 w-4" />
                Serveur affecté
              </div>
              <div className="grid grid-cols-2 gap-3 leading-relaxed">
                <Card className="p-3">
                  <span className="text-muted-foreground">Centre de données</span>
                  <br />
                  <b>{location.datacenterName}</b>
                </Card>
                <Card className="p-3">
                  <span className="text-muted-foreground">Armoire</span>
                  <br />
                  <b>{location.rackReference}</b>
                </Card>
                <Card className="p-3">
                  <span className="text-muted-foreground">Unité</span>
                  <br />
                  <b>{location.unitReference}</b> · position {location.unitPosition}
                </Card>
                <Card className="p-3">
                  <span className="text-muted-foreground">Affecté le</span>
                  <br />
                  <b>{formatDate(server.assignedAt)}</b>
                </Card>
              </div>
              <div>
                <b>Spécifications</b>
                <div className="mt-1.5 leading-7 text-muted-foreground">
                  {server.ipAddress} · {server.operatingSystem} · {server.cpuCores} cœurs · {server.ramGb} Go · {server.brand} {server.model}
                </div>
              </div>
              <div className="flex justify-end gap-3">
                <Button asChild variant="outline">
                  <Link href={`/racks/${location.rackId}?unit=${location.unitPosition}`}>
                    <Box />
                    Voir en 3D
                  </Link>
                </Button>
                <Button variant="brand" onClick={() => setDetaching(true)}>
                  Détacher
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {server && location && (
        <ConfirmDialog
          open={detaching}
          onOpenChange={setDetaching}
          danger={false}
          title={`Détacher le serveur ${server.name} ?`}
          description={
            <>
              Le serveur sera retiré de l&apos;unité <b>{location.unitReference}</b> de l&apos;armoire <b>{location.rackReference}</b> (
              {location.datacenterName}). Il passera au statut « Non affecté ».
            </>
          }
          confirmLabel="Détacher"
          onConfirm={detach}
        />
      )}
    </>
  );
}
