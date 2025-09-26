"use client";

import { useRouter } from "next/navigation";
import { useCallback } from "react";
import type { FieldValues, Path, UseFormSetError } from "react-hook-form";
import { toast } from "sonner";

import { ApiError, errorMessage } from "@/lib/api/errors";

export type MutationResult<T> = { ok: true; data: T } | { ok: false };

interface Options<F extends FieldValues> {
  /** Message de la notification de succès. */
  success: string;
  /** Formulaire où afficher les erreurs de champ renvoyées par l'API (409 / 400). */
  form?: { setError: UseFormSetError<F> };
  /** Rafraîchir les données de la page (désactivé si l'on navigue ensuite ailleurs). */
  refresh?: boolean;
}

/**
 * Exécute une écriture sur l'API, affiche le résultat et rafraîchit les données
 * rendues côté serveur (router.refresh) pour que l'affichage reste synchronisé.
 */
export function useApiMutation() {
  const router = useRouter();

  return useCallback(
    async <T, F extends FieldValues = FieldValues>(action: () => Promise<T>, options: Options<F>): Promise<MutationResult<T>> => {
      try {
        const data = await action();
        toast.success(options.success, { description: "Action enregistrée dans le journal d'audit." });
        if (options.refresh !== false) router.refresh();
        return { ok: true, data };
      } catch (e) {
        const fieldErrors = e instanceof ApiError ? Object.entries(e.fieldErrors) : [];
        if (options.form && fieldErrors.length > 0) {
          for (const [field, message] of fieldErrors) {
            options.form.setError(field as Path<F>, { type: "server", message });
          }
        } else {
          toast.error(errorMessage(e));
        }
        return { ok: false };
      }
    },
    [router],
  );
}
