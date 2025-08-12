import { NextResponse, type NextRequest } from "next/server";

/** Point de déconnexion unique, indépendant du fournisseur d'identité. */
export function GET(req: NextRequest) {
  return NextResponse.redirect(new URL("/api/auth/logout", req.url));
}
