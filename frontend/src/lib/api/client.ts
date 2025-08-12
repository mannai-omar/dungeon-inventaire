"use client";

import { LOGOUT_PATH } from "@/lib/auth/config";
import { ApiError } from "./errors";

type Method = "GET" | "POST" | "PUT" | "DELETE";

/** Appel de l'API depuis le navigateur, via le proxy BFF /api/proxy. */
async function request<T>(method: Method, path: string, body?: unknown): Promise<T> {
  const res = await fetch(`/api/proxy${path}`, {
    method,
    headers: body !== undefined ? { "Content-Type": "application/json" } : undefined,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (res.status === 401) {
    window.location.href = LOGOUT_PATH;
    throw new ApiError(401, "Session expirée, veuillez vous reconnecter.");
  }
  if (!res.ok) throw await ApiError.fromResponse(res);
  if (res.status === 204) return undefined as T;
  const text = await res.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

export const api = {
  get: <T>(path: string) => request<T>("GET", path),
  post: <T>(path: string, body?: unknown) => request<T>("POST", path, body ?? {}),
  put: <T>(path: string, body?: unknown) => request<T>("PUT", path, body ?? {}),
  delete: <T = void>(path: string) => request<T>("DELETE", path),
};
