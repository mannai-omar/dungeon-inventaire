import "server-only";

import { getAccessToken, getSession } from "@auth0/nextjs-auth0";
import { cookies } from "next/headers";

import { AUTH_MODE, DEV_SESSION_COOKIE, DEV_TOKEN_COOKIE, verifyDevToken } from "./dev-token";

export interface AppUser {
  sub: string;
  name: string;
  email?: string;
  picture?: string;
}

export interface AppSession {
  user: AppUser;
  accessToken: string;
  /** Session applicative ouverte côté backend après l'authentification. */
  backendSessionId?: string;
}

/**
 * Session de l'administrateur connecté. Le jeton d'accès reste côté serveur Next.js
 * (pattern BFF) : cookie chiffré du SDK Auth0, ou cookie httpOnly en mode dev.
 */
export async function getAppSession(): Promise<AppSession | null> {
  return AUTH_MODE === "dev" ? getDevSession() : getAuth0Session();
}

async function getAuth0Session(): Promise<AppSession | null> {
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

async function getDevSession(): Promise<AppSession | null> {
  const store = cookies();
  const token = store.get(DEV_TOKEN_COOKIE)?.value;
  const payload = await verifyDevToken(token);
  if (!payload || !token) return null;
  return {
    user: { sub: payload.sub ?? "dev", name: payload.name ?? "Développeur", email: payload.email },
    accessToken: token,
    backendSessionId: store.get(DEV_SESSION_COOKIE)?.value,
  };
}
