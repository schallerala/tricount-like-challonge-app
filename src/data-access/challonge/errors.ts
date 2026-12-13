export const CHALLONGE_RATE_LIMIT_MESSAGE =
  "Le quota de l'API Challonge a été atteint (trop de requêtes). Veuillez réessayer plus tard ou contacter l'organisateur.";

export class ChallongeRateLimitError extends Error {
  readonly status = 429;

  constructor(message = CHALLONGE_RATE_LIMIT_MESSAGE) {
    super(message);
    this.name = "ChallongeRateLimitError";
  }
}

export function isChallongeRateLimitError(
  error: unknown,
): error is ChallongeRateLimitError {
  return (
    error instanceof ChallongeRateLimitError ||
    (error instanceof Error && error.name === "ChallongeRateLimitError")
  );
}

export function assertChallongeResponseOk(
  response: Response,
  fallbackMessage: string,
): void {
  if (response.status === 429) {
    throw new ChallongeRateLimitError();
  }

  if (!response.ok) {
    throw new Error(`${fallbackMessage}: ${response.statusText}`);
  }
}
