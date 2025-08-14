import { NextResponse, type NextRequest } from "next/server";

import { closeBackendSession } from "@/lib/api/backend-session";
import { LOGIN_PATH } from "@/lib/auth/config";
import { AUTH_MODE, DEV_SESSION_COOKIE, DEV_TOKEN_COOKIE } from "@/lib/auth/dev-token";

/** Déconnexion du mode développement : ferme la session backend et efface les cookies. */
export async function GET(req: NextRequest) {
  if (AUTH_MODE !== "dev") return new NextResponse(null, { status: 404 });

  const token = req.cookies.get(DEV_TOKEN_COOKIE)?.value;
  const sessionId = req.cookies.get(DEV_SESSION_COOKIE)?.value;
  if (token && sessionId) await closeBackendSession(token, sessionId);

  const res = NextResponse.redirect(new URL(LOGIN_PATH, req.url));
  res.cookies.delete(DEV_TOKEN_COOKIE);
  res.cookies.delete(DEV_SESSION_COOKIE);
  return res;
}
