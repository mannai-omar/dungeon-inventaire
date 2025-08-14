import { NextResponse, type NextRequest } from "next/server";

import { openBackendSession } from "@/lib/api/backend-session";
import { clientIp } from "@/lib/api/config";
import { ApiError } from "@/lib/api/errors";
import { HOME_PATH, LOGIN_PATH } from "@/lib/auth/config";
import { AUTH_MODE, DEV_SESSION_COOKIE, DEV_TOKEN_COOKIE, DEV_USERS, signDevToken } from "@/lib/auth/dev-token";

/** Connexion du mode développement : signe un jeton pour un compte de démonstration. */
export async function POST(req: NextRequest) {
  if (AUTH_MODE !== "dev") return new NextResponse(null, { status: 404 });

  const form = await req.formData();
  const user = DEV_USERS.find((u) => u.id === form.get("user"));
  if (!user) return NextResponse.redirect(new URL(`${LOGIN_PATH}?error=auth`, req.url), 303);

  const token = await signDevToken(user);
  let sessionId: string;
  try {
    sessionId = await openBackendSession(token, req.headers.get("user-agent"), clientIp(req.headers));
  } catch (e) {
    const code = e instanceof ApiError && e.status === 403 ? "forbidden" : "auth";
    return NextResponse.redirect(new URL(`${LOGIN_PATH}?error=${code}`, req.url), 303);
  }

  const res = NextResponse.redirect(new URL(HOME_PATH, req.url), 303);
  const cookie = { httpOnly: true, sameSite: "lax" as const, secure: process.env.NODE_ENV === "production", path: "/", maxAge: 8 * 3600 };
  res.cookies.set(DEV_TOKEN_COOKIE, token, cookie);
  res.cookies.set(DEV_SESSION_COOKIE, sessionId, cookie);
  return res;
}
