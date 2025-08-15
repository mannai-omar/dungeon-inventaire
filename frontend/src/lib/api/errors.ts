/** Erreur renvoyée par l'API (format RFC 7807 « problem+json »). */
export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    /** Erreurs par champ de formulaire, ex. { name: "Ce nom existe déjà." }. */
    public readonly fieldErrors: Record<string, string> = {},
  ) {
    super(message);
    this.name = "ApiError";
  }

  static async fromResponse(res: Response): Promise<ApiError> {
    try {
      const problem = (await res.json()) as { title?: string; detail?: string; errors?: Record<string, string> };
      return new ApiError(res.status, problem.detail ?? problem.title ?? res.statusText, problem.errors ?? {});
    } catch {
      return new ApiError(res.status, res.statusText || "Erreur inattendue");
    }
  }
}

/** Message lisible pour n'importe quelle erreur. */
export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error) return error.message;
  return "Une erreur inattendue est survenue.";
}
