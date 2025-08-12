import { redirect } from "next/navigation";

import { AppShell } from "@/components/layout/app-shell";
import { LOGIN_PATH, LOGOUT_PATH } from "@/lib/auth/config";
import { getAppSession } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await getAppSession();
  if (!session) redirect(LOGIN_PATH);

  return (
    <AppShell userName={session.user.name} logoutHref={LOGOUT_PATH}>
      {children}
    </AppShell>
  );
}
