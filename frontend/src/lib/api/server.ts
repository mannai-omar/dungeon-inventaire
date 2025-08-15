import "server-only";

import { notFound, redirect } from "next/navigation";

import { LOGIN_PATH, LOGOUT_PATH } from "@/lib/auth/config";
import { getAppSession } from "@/lib/auth/session";
import { BACKEND_URL, SESSION_HEADER } from "./config";
import { ApiError } from "./errors";

/**
 * Lecture de l'API depuis un Server Component (rendu côté serveur).
 * - 401 : session révoquée ou expirée → déconnexion ;
 * - 404 : page introuvable de Next.js.
 */
export async function apiGet<T>(path: string): Promise<T> {
  const session = await getAppSession();
  if (!session) redirect(LOGIN_PATH);

  const headers: Record<string, string> = { Authorization: `Bearer ${session.accessToken}`, Accept: "application/json" };
  if (session.backendSessionId) headers[SESSION_HEADER] = session.backendSessionId;

  const res = await fetch(`${BACKEND_URL}${path}`, { headers, cache: "no-store" });
  if (res.status === 401) redirect(LOGOUT_PATH);
  if (res.status === 404) notFound();
  if (!res.ok) throw await ApiError.fromResponse(res);
  return (await res.json()) as T;
}
