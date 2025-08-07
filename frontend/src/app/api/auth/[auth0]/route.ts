import { handleAuth, handleLogin, handleLogout } from "@auth0/nextjs-auth0";
import type { NextRequest } from "next/server";

import { HOME_PATH, LOGIN_PATH, SOCIAL_CONNECTIONS } from "@/lib/auth/config";

const ALLOWED_CONNECTIONS: string[] = Object.values(SOCIAL_CONNECTIONS);

/**
 * Routes du SDK Auth0 : /api/auth/login, /callback, /logout, /me.
 * Le paramètre ?connection= permet d'aller directement sur Google ou GitHub
 * depuis la page de connexion de l'application.
 */
export const GET = handleAuth({
  login: handleLogin((req) => {
    const url = new URL((req as NextRequest).url);
    const connection = url.searchParams.get("connection");
    return {
      authorizationParams: {
        audience: process.env.AUTH0_AUDIENCE,
        scope: process.env.AUTH0_SCOPE ?? "openid profile email",
        connection: connection && ALLOWED_CONNECTIONS.includes(connection) ? connection : undefined,
      },
      returnTo: HOME_PATH,
    };
  }),
  logout: handleLogout({ returnTo: LOGIN_PATH }),
});
