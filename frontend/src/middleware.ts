import { getSession } from "@auth0/nextjs-auth0/edge";
import { NextResponse, type NextRequest } from "next/server";

import { AUTH_MODE, DEV_TOKEN_COOKIE, verifyDevToken } from "@/lib/auth/dev-token";

/**
 * Toutes les pages de l'application exigent une session.
 * Sans session, l'utilisateur est renvoyé vers la page de connexion.
 */
export async function middleware(req: NextRequest) {
  const res = NextResponse.next();
  const authenticated =
    AUTH_MODE === "dev"
      ? (await verifyDevToken(req.cookies.get(DEV_TOKEN_COOKIE)?.value)) !== null
      : (await getSession(req, res)) != null;

  return authenticated ? res : NextResponse.redirect(new URL("/login", req.url));
}

export const config = {
  // Exclut la connexion, les routes d'authentification, l'API (protégée séparément) et les fichiers statiques.
  matcher: ["/((?!login|logout|api/|_next/static|_next/image|favicon.ico|logo.png).*)"],
};
