"use client";

import { MapPinIcon } from "lucide-react";
import { useActionState, useState } from "react";
import {
  MAX_SCORE,
  MIN_SCORE,
  parseScoreValue,
  type SubmitScoreState,
} from "./score-validation";

export type PlayerProps = {
  id: string;
  name: string;
};

export function InProgressVersusTable({
  submitAction,
  player1Props,
  player2Props,
  stationName,
}: {
  submitAction: (
    prevState: SubmitScoreState,
    formData: FormData,
  ) => Promise<SubmitScoreState>;
  player1Props: PlayerProps;
  player2Props: PlayerProps;
  stationName?: string;
}) {
  const [state, formAction, isPending] = useActionState(submitAction, {
    error: null,
  });

  const [player1Input, setPlayer1Input] = useState("");
  const [player2Input, setPlayer2Input] = useState("");
  const [touched, setTouched] = useState({ player1: false, player2: false });

  const player1Score = parseScoreValue(player1Input);
  const player2Score = parseScoreValue(player2Input);

  const player1Error =
    touched.player1 && player1Score === null ? "Score invalide" : null;
  const player2Error =
    touched.player2 && player2Score === null ? "Score invalide" : null;

  const winner: "player1" | "tie" | "player2" =
    player1Score !== null && player2Score !== null
      ? player1Score > player2Score
        ? "player1"
        : player2Score > player1Score
          ? "player2"
          : "tie"
      : "tie";

  const isSubmitDisabled =
    player1Score === null || player2Score === null || isPending;

  return (
    <form action={formAction} className="w-full">
      <table className="w-full">
        <tbody>
          <tr className="text-2xl flex">
            <td className="flex-[3]">
              {player1Props.name}
              {winner === "player1" && " 🏆"}
            </td>
            <td className="flex-1">
              <input
                type="number"
                inputMode="numeric"
                name="player1Score"
                min={MIN_SCORE}
                max={MAX_SCORE}
                step={1}
                required
                readOnly={isPending}
                value={player1Input}
                className="border w-full text-center border-gray-300 p-3"
                onChange={(e) => {
                  setPlayer1Input(e.target.value);
                  setTouched((prev) => ({ ...prev, player1: true }));
                }}
              />
              {player1Error && (
                <p className="text-red-500 text-sm mt-1">{player1Error}</p>
              )}
            </td>
          </tr>
          <tr>
            <td colSpan={2} className="text-center text-gray-400">
              vs
            </td>
          </tr>
          <tr className="text-2xl flex">
            <td className="flex-[3]">
              {player2Props.name}
              {winner === "player2" && " 🏆"}
            </td>
            <td className="flex-1">
              <input
                type="number"
                inputMode="numeric"
                name="player2Score"
                min={MIN_SCORE}
                max={MAX_SCORE}
                step={1}
                required
                readOnly={isPending}
                value={player2Input}
                className="border w-full text-center border-gray-300 p-3"
                onChange={(e) => {
                  setPlayer2Input(e.target.value);
                  setTouched((prev) => ({ ...prev, player2: true }));
                }}
              />
              {player2Error && (
                <p className="text-red-500 text-sm mt-1">{player2Error}</p>
              )}
            </td>
          </tr>
        </tbody>
      </table>
      {stationName && (
        <p className="mt-8 text-gray-500 flex gap-x-3">
          <MapPinIcon />
          {stationName}
        </p>
      )}
      {state.error && (
        <div
          role="alert"
          className="mt-6 rounded border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {state.error}
        </div>
      )}
      <div className="mt-12 flex justify-end">
        <button
          type="submit"
          className={`bg-blue-500 text-white px-4 py-2 rounded ${
            isSubmitDisabled ? "opacity-50 cursor-not-allowed" : ""
          }`}
          disabled={isSubmitDisabled}
        >
          {isPending ? "Envoi en cours..." : "Soumettre les scores"}
        </button>
      </div>
    </form>
  );
}
