import { NextResponse, type NextRequest } from "next/server";

import { BACKEND_URL, SESSION_HEADER, clientIp } from "@/lib/api/config";
import { getAppSession } from "@/lib/auth/session";

/**
 * Proxy BFF (Backend For Frontend) : les composants client appellent /api/proxy/...,
 * le serveur Next.js ajoute le jeton d'accès et l'identifiant de session puis relaie
 * la requête vers /api/... du backend. Le jeton n'est jamais exposé au navigateur.
 */
async function forward(req: NextRequest, { params }: { params: { path: string[] } }) {
  const session = await getAppSession();
  if (!session) {
    return NextResponse.json({ title: "Non authentifié", status: 401, detail: "Session expirée." }, { status: 401 });
  }
  if (params.path.some((segment) => segment === "." || segment === "..")) {
    return NextResponse.json({ title: "Requête invalide", status: 400 }, { status: 400 });
  }

  const target = `${BACKEND_URL}/api/${params.path.map(encodeURIComponent).join("/")}${req.nextUrl.search}`;
  const headers = new Headers({ Authorization: `Bearer ${session.accessToken}`, Accept: "application/json" });
  const contentType = req.headers.get("content-type");
  if (contentType) headers.set("Content-Type", contentType);
  const userAgent = req.headers.get("user-agent");
  if (userAgent) headers.set("User-Agent", userAgent);
  const ip = clientIp(req.headers);
  if (ip) headers.set("X-Forwarded-For", ip);
  if (session.backendSessionId) headers.set(SESSION_HEADER, session.backendSessionId);

  const hasBody = !["GET", "HEAD"].includes(req.method);
  const upstream = await fetch(target, {
    method: req.method,
    headers,
    body: hasBody ? await req.text() : undefined,
    cache: "no-store",
  });

  const body = upstream.status === 204 ? null : await upstream.text();
  return new NextResponse(body, {
    status: upstream.status,
    headers: { "Content-Type": upstream.headers.get("content-type") ?? "application/json" },
  });
}

export { forward as GET, forward as POST, forward as PUT, forward as PATCH, forward as DELETE };
