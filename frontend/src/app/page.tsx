import Image from "next/image";

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-3">
      <Image src="/logo.png" alt="Dungeon" width={74} height={62} priority />
      <h1 className="text-2xl font-semibold">Dungeon Inventaire IT</h1>
      <p className="text-muted-foreground">Plateforme de gestion d&apos;inventaire — en cours de développement.</p>
    </main>
  );
}
