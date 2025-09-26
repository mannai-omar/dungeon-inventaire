import Link from "next/link";

import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-3 p-8 text-center">
      <p className="text-5xl font-bold text-primary">404</p>
      <h1 className="text-lg font-bold">Ressource introuvable</h1>
      <p className="text-muted-foreground">L&apos;élément demandé n&apos;existe pas ou a été supprimé.</p>
      <Button asChild>
        <Link href="/datacenters">Retour à l&apos;inventaire</Link>
      </Button>
    </main>
  );
}
