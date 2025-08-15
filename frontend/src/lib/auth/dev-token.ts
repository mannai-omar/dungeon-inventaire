import { SignJWT, jwtVerify, type JWTPayload } from "jose";

/**
 * Mode d'authentification local (AUTH_MODE=dev) : le serveur Next.js signe lui-même
 * des JWT HS256 que le backend accepte avec le profil Spring « dev ».
 * Permet de lancer l'application sans tenant Auth0. Jamais en production.
 */
export const AUTH_MODE: "auth0" | "dev" = process.env.AUTH_MODE === "dev" ? "dev" : "auth0";

export const DEV_TOKEN_COOKIE = "dungeon_dev_token";
export const DEV_SESSION_COOKIE = "dungeon_dev_sid";

const ISSUER = "dungeon-dev";
const NAMESPACE = process.env.AUTH0_CLAIMS_NAMESPACE ?? "https://dungeon.tn/";
const AUDIENCE = process.env.AUTH0_AUDIENCE ?? "https://api.inventaire.dungeon.tn";

export interface DevUser {
  id: string;
  name: string;
  email: string;
}

/** Comptes de démonstration (mêmes identifiants que les données de démo du backend). */
export const DEV_USERS: DevUser[] = [
  { id: "mannai.omar", name: "Mannai Omar", email: "mannai.omar@dungeon.tn" },
  { id: "jlassi.amine", name: "Mohamed Amine Jlassi", email: "amine.jlassi@dungeon.tn" },
];

function secret() {
  const value = process.env.DEV_JWT_SECRET;
  if (!value || value.length < 32) throw new Error("DEV_JWT_SECRET doit contenir au moins 32 caractères");
  return new TextEncoder().encode(value);
}

export async function signDevToken(user: DevUser): Promise<string> {
  return new SignJWT({
    name: user.name,
    email: user.email,
    [`${NAMESPACE}name`]: user.name,
    [`${NAMESPACE}email`]: user.email,
    [`${NAMESPACE}roles`]: ["ADMIN"],
  })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setSubject(`dev|${user.id}`)
    .setIssuer(ISSUER)
    .setAudience(AUDIENCE)
    .setIssuedAt()
    .setExpirationTime("8h")
    .sign(secret());
}

export async function verifyDevToken(token: string | undefined): Promise<(JWTPayload & { name?: string; email?: string }) | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret(), { issuer: ISSUER, audience: AUDIENCE });
    return payload as JWTPayload & { name?: string; email?: string };
  } catch {
    return null;
  }
}
