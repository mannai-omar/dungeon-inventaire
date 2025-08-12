import "server-only";

import { getAccessToken, getSession } from "@auth0/nextjs-auth0";

export interface AppUser {
  sub: string;
  name: string;
  email?: string;
  picture?: string;
}

export interface AppSession {
  user: AppUser;
  accessToken: string;
  /** Session applicative ouverte côté backend au retour d'Auth0. */
  backendSessionId?: string;
}

/**
 * Session de l'administrateur connecté, lue depuis le cookie chiffré du SDK Auth0.
 * Le jeton d'accès ne quitte jamais le serveur Next.js (pattern BFF).
 */
export async function getAppSession(): Promise<AppSession | null> {
  const session = await getSession();
  if (!session) return null;
  try {
    const { accessToken } = await getAccessToken();
    if (!accessToken) return null;
    return {
      user: {
        sub: session.user.sub,
        name: session.user.name ?? session.user.email ?? "Administrateur",
        email: session.user.email,
        picture: session.user.picture,
      },
      accessToken,
      backendSessionId: session.backendSessionId as string | undefined,
    };
  } catch {
    // Jeton expiré et non renouvelable : l'utilisateur doit se reconnecter.
    return null;
  }
}
