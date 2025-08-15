import {
  getSession,
  handleAuth,
  handleCallback,
  handleLogin,
  handleLogout,
  type AppRouteHandlerFnContext,
  type Session,
} from "@auth0/nextjs-auth0";
import { NextResponse, type NextRequest } from "next/server";

import { closeBackendSession, openBackendSession } from "@/lib/api/backend-session";
import { clientIp } from "@/lib/api/config";
import { ApiError } from "@/lib/api/errors";
import { HOME_PATH, LOGIN_PATH, SOCIAL_CONNECTIONS } from "@/lib/auth/config";

const ALLOWED_CONNECTIONS: string[] = Object.values(SOCIAL_CONNECTIONS);

/**
 * Routes du SDK Auth0 : /api/auth/login, /callback, /logout, /me.
 * - login : ?connection= permet d'aller directement sur Google ou GitHub ;
 * - callback : ouvre la session applicative côté backend (et vérifie le rôle ADMIN) ;
 * - logout : ferme la session applicative puis la session Auth0.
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

  callback: handleCallback({
    afterCallback: async (req: NextRequest, session: Session) => {
      if (!session.accessToken) throw new Error("Jeton d'accès absent");
      session.backendSessionId = await openBackendSession(
        session.accessToken,
        req.headers.get("user-agent"),
        clientIp(req.headers),
      );
      return session;
    },
  }),

  logout: async (req: NextRequest, ctx: AppRouteHandlerFnContext) => {
    const session = await getSession();
    if (session?.accessToken && session.backendSessionId) {
      await closeBackendSession(session.accessToken, session.backendSessionId as string);
    }
    return handleLogout(req, ctx, { returnTo: LOGIN_PATH });
  },

  onError(req: NextRequest, error: Error) {
    const cause = (error as Error & { cause?: unknown }).cause;
    const forbidden = cause instanceof ApiError && cause.status === 403;
    const url = new URL(LOGIN_PATH, req.url);
    url.searchParams.set("error", forbidden ? "forbidden" : "auth");
    return NextResponse.redirect(url);
  },
});
