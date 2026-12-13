import { Type } from "@sinclair/typebox/type";
import { Value } from "@sinclair/typebox/value";

export type SubmitScoreState = {
  error: string | null;
};

export const MIN_SCORE = 0;
export const MAX_SCORE = 5000;

const SCORE_DIGITS_REGEX = /^\d+$/;

const ScoreSchema = Type.Integer({
  minimum: MIN_SCORE,
  maximum: MAX_SCORE,
});

const ScoreFormSchema = Type.Object({
  player1Score: ScoreSchema,
  player2Score: ScoreSchema,
});

export const INVALID_SCORE_ERROR =
  "Veuillez saisir des scores valides (entiers entre 0 et 5000).";

export function parseScoreValue(
  raw: FormDataEntryValue | null | undefined,
): number | null {
  if (typeof raw !== "string" || !SCORE_DIGITS_REGEX.test(raw)) {
    return null;
  }

  const parsed = Number(raw);
  if (!Value.Check(ScoreSchema, parsed)) {
    return null;
  }

  return parsed;
}

export type ParseScoreFormDataResult =
  | {
      success: true;
      data: {
        player1Score: number;
        player2Score: number;
      };
    }
  | {
      success: false;
      error: string;
    };

export function parseScoreFormData(
  formData: FormData,
): ParseScoreFormDataResult {
  const player1Score = parseScoreValue(formData.get("player1Score"));
  const player2Score = parseScoreValue(formData.get("player2Score"));

  if (player1Score === null || player2Score === null) {
    return {
      success: false,
      error: INVALID_SCORE_ERROR,
    };
  }

  try {
    const data = Value.Parse(ScoreFormSchema, {
      player1Score,
      player2Score,
    });
    return {
      success: true,
      data,
    };
  } catch {
    return {
      success: false,
      error: INVALID_SCORE_ERROR,
    };
  }
}
