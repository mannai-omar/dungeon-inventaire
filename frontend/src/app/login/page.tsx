import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";

import { GitHubIcon, GoogleIcon } from "@/components/icons/brand-icons";
import { HOME_PATH, SOCIAL_CONNECTIONS } from "@/lib/auth/config";
import { AUTH_MODE, DEV_USERS } from "@/lib/auth/dev-token";
import { getAppSession } from "@/lib/auth/session";
import { initials } from "@/lib/format";

export const metadata: Metadata = { title: "Connexion" };

const ERRORS: Record<string, string> = {
  forbidden: "Votre compte n'a pas le rôle administrateur requis pour accéder à l'inventaire.",
  auth: "La connexion a échoué. Veuillez réessayer.",
};

const providerButton =
  "flex w-full items-center gap-3 rounded border border-gray-300 px-4 py-3 text-sm transition-colors hover:bg-gray-50";

export default async function LoginPage({ searchParams }: { searchParams: { error?: string } }) {
  if (await getAppSession()) redirect(HOME_PATH);
  const error = searchParams.error ? ERRORS[searchParams.error] ?? ERRORS.auth : undefined;

  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#1e1a4a] to-[#3b3180] p-4">
      <div className="w-full max-w-[400px] rounded-lg bg-white px-10 pb-8 pt-10 text-center shadow-2xl">
        <Image src="/logo.png" alt="Dungeon" width={74} height={62} className="mx-auto" priority />
        <h1 className="mb-2 mt-5 text-2xl font-semibold">Bienvenue</h1>
        <p className="mb-7 text-sm text-muted-foreground">
          Connectez-vous à Dungeon pour accéder à l&apos;inventaire IT.
        </p>

        {error && (
          <p role="alert" className="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-left text-xs text-red-700">
            {error}
          </p>
        )}

        {AUTH_MODE === "dev" ? (
          <form action="/api/dev-auth/login" method="post" className="flex flex-col gap-2.5">
            <p className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-left text-xs text-amber-800">
              Mode développement : connexion locale sans Auth0, avec un compte de démonstration.
            </p>
            {DEV_USERS.map((u) => (
              <button key={u.id} type="submit" name="user" value={u.id} className={providerButton}>
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-[10px] font-semibold text-white">
                  {initials(u.name)}
                </span>
                Continuer en tant que {u.name}
              </button>
            ))}
          </form>
        ) : (
          <div className="flex flex-col gap-2.5">
            <a href={`/api/auth/login?connection=${SOCIAL_CONNECTIONS.google}`} className={providerButton}>
              <GoogleIcon />
              Continuer avec Google
            </a>
            <a href={`/api/auth/login?connection=${SOCIAL_CONNECTIONS.github}`} className={providerButton}>
              <GitHubIcon />
              Continuer avec GitHub
            </a>
          </div>
        )}

        <p className="mt-6 text-xs text-muted-foreground">
          Authentification unique sécurisée par Auth0 (OAuth 2.0 / OpenID Connect).
        </p>
      </div>
    </main>
  );
}
