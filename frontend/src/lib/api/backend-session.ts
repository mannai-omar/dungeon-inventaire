import "server-only";

import { BACKEND_URL, SESSION_HEADER } from "./config";
import { ApiError } from "./errors";

interface OpenedSession {
  id: string;
}

/**
 * Ouvre la session applicative côté backend juste après l'authentification.
 * Le backend provisionne l'administrateur et vérifie son rôle : un 403 signifie
 * que le compte n'est pas autorisé à accéder à l'inventaire.
 */
export async function openBackendSession(accessToken: string, userAgent?: string | null, ip?: string): Promise<string> {
  const headers: Record<string, string> = { Authorization: `Bearer ${accessToken}` };
  if (userAgent) headers["User-Agent"] = userAgent;
  if (ip) headers["X-Forwarded-For"] = ip;

  const res = await fetch(`${BACKEND_URL}/api/auth/sessions`, { method: "POST", headers, cache: "no-store" });
  if (!res.ok) throw await ApiError.fromResponse(res);
  return ((await res.json()) as OpenedSession).id;
}

/** Ferme la session applicative (déconnexion). Les erreurs sont ignorées : la déconnexion doit toujours aboutir. */
export async function closeBackendSession(accessToken: string, sessionId: string): Promise<void> {
  await fetch(`${BACKEND_URL}/api/auth/sessions/${encodeURIComponent(sessionId)}?logout=true`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${accessToken}`, [SESSION_HEADER]: sessionId },
    cache: "no-store",
  }).catch(() => undefined);
}
