import "server-only";

/** URL interne du backend Spring Boot (jamais exposée au navigateur). */
export const BACKEND_URL = (process.env.BACKEND_URL ?? "http://localhost:8080").replace(/\/$/, "");

/** En-tête transportant l'identifiant de session applicative (révocable depuis le profil). */
export const SESSION_HEADER = "X-Session-Id";

/** Première adresse IP du client, transmise au backend pour l'historique des sessions. */
export function clientIp(headers: Headers): string | undefined {
  return headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? headers.get("x-real-ip") ?? undefined;
}
