import type { Metadata } from "next";
import { Check, ShieldCheck, User } from "lucide-react";

import { UserAvatar } from "@/components/common/user-avatar";
import { PageContainer, PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { SessionsCard } from "@/features/profile/sessions-card";
import { apiGet } from "@/lib/api/server";
import { formatDateTime } from "@/lib/format";
import type { AdminSessionInfo, Profile } from "@/lib/types/admin";

export const metadata: Metadata = { title: "Profil" };

export default async function ProfilePage() {
  const [profile, sessions] = await Promise.all([
    apiGet<Profile>("/api/users/me"),
    apiGet<AdminSessionInfo[]>("/api/auth/sessions"),
  ]);

  return (
    <PageContainer>
      <PageHeader icon={User} title="Profil" />
      <div className="mt-4 flex flex-col items-stretch gap-4 lg:flex-row">
        <Card className="flex-1 p-[22px]">
          <div className="flex items-center gap-4">
            <UserAvatar name={profile.fullName} className="h-16 w-16 text-[22px]" />
            <div>
              <b className="text-lg">{profile.fullName}</b>
              <div className="text-muted-foreground">
                Administrateur{profile.email ? ` · ${profile.email}` : ""}
              </div>
              <div className="mt-2 flex gap-2">
                {profile.email && (
                  <Badge variant="success">
                    <Check />
                    Email vérifié
                  </Badge>
                )}
                <Badge>
                  <ShieldCheck />
                  Connexion via {profile.provider}
                </Badge>
              </div>
            </div>
          </div>
          <dl className="mt-6 grid grid-cols-2 gap-x-5 gap-y-3.5 text-[12.5px]">
            <div>
              <dt className="text-muted-foreground">Fournisseur d&apos;identité</dt>
              <dd>Auth0 · {profile.provider}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Rôle</dt>
              <dd>{profile.roles.join(", ") || "—"}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Dernière connexion</dt>
              <dd>{formatDateTime(profile.lastLoginAt)}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Authentification multifacteur</dt>
              <dd>{profile.mfaEnabled ? "Activée" : "Non activée"}</dd>
            </div>
          </dl>
        </Card>
        <SessionsCard sessions={sessions} />
      </div>
    </PageContainer>
  );
}
