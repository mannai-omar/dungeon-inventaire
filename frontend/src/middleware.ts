import { getSession } from "@auth0/nextjs-auth0/edge";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Toutes les pages de l'application exigent une session.
 * Sans session, l'utilisateur est renvoyé vers la page de connexion.
 */
export async function middleware(req: NextRequest) {
  const res = NextResponse.next();
  const session = await getSession(req, res);
  if (session) return res;

  const login = new URL("/login", req.url);
  return NextResponse.redirect(login);
}

export const config = {
  // Exclut la connexion, les routes d'authentification, l'API (protégée séparément) et les fichiers statiques.
  matcher: ["/((?!login|logout|api/|_next/static|_next/image|favicon.ico|logo.png).*)"],
};
