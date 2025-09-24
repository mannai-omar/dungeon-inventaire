"use client";

import { useEffect } from "react";
import { RotateCcw, TriangleAlert } from "lucide-react";

import { Button } from "@/components/ui/button";

/** Erreur inattendue pendant le rendu d'une page (API indisponible, droits insuffisants…). */
export default function AppError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 p-8 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#fef3f2] text-[#d92d20]">
        <TriangleAlert className="h-6 w-6" />
      </span>
      <h2 className="text-lg font-bold">Impossible d&apos;afficher cette page</h2>
      <p className="max-w-md text-muted-foreground">
        Le service d&apos;inventaire n&apos;a pas pu répondre. Vérifiez que l&apos;API est démarrée puis réessayez.
      </p>
      <Button onClick={reset}>
        <RotateCcw />
        Réessayer
      </Button>
    </div>
  );
}
