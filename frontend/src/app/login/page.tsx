import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";

import { GitHubIcon, GoogleIcon } from "@/components/icons/brand-icons";
import { HOME_PATH, SOCIAL_CONNECTIONS } from "@/lib/auth/config";
import { getAppSession } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Connexion" };

const ERRORS: Record<string, string> = {
  forbidden: "Votre compte n'a pas le rôle administrateur requis pour accéder à l'inventaire.",
  auth: "La connexion a échoué. Veuillez réessayer.",
};

export default async function LoginPage({ searchParams }: { searchParams: { error?: string } }) {
  const error = searchParams.error ? ERRORS[searchParams.error] ?? ERRORS.auth : undefined;

  if (await getAppSession()) redirect(HOME_PATH);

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

        <div className="flex flex-col gap-2.5">
          <a
            href={`/api/auth/login?connection=${SOCIAL_CONNECTIONS.google}`}
            className="flex items-center gap-3 rounded border border-gray-300 px-4 py-3 text-sm transition-colors hover:bg-gray-50"
          >
            <GoogleIcon />
            Continuer avec Google
          </a>
          <a
            href={`/api/auth/login?connection=${SOCIAL_CONNECTIONS.github}`}
            className="flex items-center gap-3 rounded border border-gray-300 px-4 py-3 text-sm transition-colors hover:bg-gray-50"
          >
            <GitHubIcon />
            Continuer avec GitHub
          </a>
        </div>

        <p className="mt-6 text-xs text-muted-foreground">
          Authentification unique sécurisée par Auth0 (OAuth 2.0 / OpenID Connect).
        </p>
      </div>
    </main>
  );
}
