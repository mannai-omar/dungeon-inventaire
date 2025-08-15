import { PageContainer, PageHeader } from "@/components/layout/page-header";
import { getAppSession } from "@/lib/auth/session";

export default async function HomePage() {
  const session = await getAppSession();
  return (
    <PageContainer>
      <PageHeader title={`Bienvenue, ${session?.user.name ?? ""}`} />
      <p className="mt-2 text-muted-foreground">Vous êtes connecté à l&apos;inventaire IT de Dungeon.</p>
    </PageContainer>
  );
}
