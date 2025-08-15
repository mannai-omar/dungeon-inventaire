"use client";

import { Toaster as Sonner } from "sonner";

/** Notifications (succès / erreur) affichées en bas à droite, comme dans la maquette. */
export function Toaster() {
  return (
    <Sonner
      position="bottom-right"
      richColors
      closeButton
      toastOptions={{ classNames: { toast: "text-[13px]", description: "text-xs" } }}
    />
  );
}
