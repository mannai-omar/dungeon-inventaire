import { NextResponse, type NextRequest } from "next/server";

import { AUTH_MODE } from "@/lib/auth/dev-token";

/** Point de déconnexion unique, indépendant du fournisseur d'identité. */
export function GET(req: NextRequest) {
  const target = AUTH_MODE === "dev" ? "/api/dev-auth/logout" : "/api/auth/logout";
  return NextResponse.redirect(new URL(target, req.url));
}
