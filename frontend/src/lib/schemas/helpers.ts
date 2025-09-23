import { zodResolver } from "@hookform/resolvers/zod";
import type { Resolver } from "react-hook-form";
import { z } from "zod";

/** Texte obligatoire (espaces de début et de fin ignorés). */
export const requiredText = (message: string, max = 255) =>
  z.string({ required_error: message }).trim().min(1, message).max(max, `${max} caractères maximum.`);

/** Texte facultatif ; la chaîne vide est acceptée. */
export const optionalText = (max = 255) => z.string().trim().max(max, `${max} caractères maximum.`).optional().default("");

/** Champ numérique saisi dans un <input> : la chaîne vide devient « non renseigné ». */
export const numeric = <T extends z.ZodTypeAny>(schema: T) =>
  z.preprocess((v) => (v === "" || v === null || v === undefined ? undefined : Number(v)), schema);

export const requiredNumber = (message: string) =>
  z.number({ required_error: message, invalid_type_error: "Valeur numérique attendue." });

/** Liste déroulante obligatoire (valeur sous forme de chaîne). */
export const requiredSelect = (message: string) => z.string({ required_error: message }).min(1, message);

/** Date ISO (aaaa-mm-jj) facultative. */
export const optionalDate = z.string().optional().default("");

/** Date ISO non postérieure à aujourd'hui. */
export const notInFuture = (value: string | undefined) => !value || value <= new Date().toISOString().slice(0, 10);

/** Convertit les chaînes vides en null pour l'API. */
export const nullIfEmpty = (value?: string | null) => (value && value.trim() ? value.trim() : null);

export const todayIso = () => new Date().toISOString().slice(0, 10);

/**
 * Résolveur React Hook Form typé sur l'entrée ET la sortie du schéma Zod.
 * `zodResolver` est typé sur la sortie seule ; or les champs numériques arrivent
 * sous forme de chaînes (entrée) puis sont convertis (sortie) par `numeric()`.
 */
export function formResolver<S extends z.ZodTypeAny>(schema: S): Resolver<z.input<S>, unknown> {
  return zodResolver(schema) as unknown as Resolver<z.input<S>, unknown>;
}
