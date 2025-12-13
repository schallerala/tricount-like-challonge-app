"use client";

import { MapPinIcon } from "lucide-react";
import { useRef, useState } from "react";

export type PlayerProps = {
  id: string;
  name: string;
};

export function InProgressVersusTable({
  player1Props,
  player2Props,
  stationName
}: {
  player1Props: PlayerProps;
  player2Props: PlayerProps;
  stationName?: string;
}) {
  const player1ScoreRef = useRef<HTMLInputElement>(null);
  const player2ScoreRef = useRef<HTMLInputElement>(null);

  const [errors, setErrors] = useState<{player1: string | null; player2: string | null}>({player1: null, player2: null});

  const [winner, setWinner] = useState<"player1" | "tie" | "player2">("tie");

  function getPlayer1Score() {
    return parseInt(player1ScoreRef.current?.value ?? '', 10);
  }

  function getPlayer2Score() {
    return parseInt(player2ScoreRef.current?.value ?? '', 10);
  }

  function onValidScoresChangeWinner() {
    const player1Score = getPlayer1Score();
    const player2Score = getPlayer2Score();

    if (player1Score > player2Score) {
      setWinner("player1");
    } else if (player2Score > player1Score) {
      setWinner("player2");
    } else {
      setWinner("tie");
    }
  }

  function onchangeValidate () {
    const player1Score = getPlayer1Score();
    const player2Score = getPlayer2Score();

    const newErrors: typeof errors = {player1: null, player2: null};

    if (isNaN(player1Score) || player1Score < 0) {
      newErrors.player1 = "Score invalide";
    }

    if (isNaN(player2Score) || player2Score < 0) {
      newErrors.player2 = "Score invalide";
    }
    setErrors(newErrors);

    if (!newErrors.player1 && !newErrors.player2) {
      onValidScoresChangeWinner();
    } else {
      setWinner("tie");
    }
  };

  return (
    <>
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
              name="player1Score"
              min="0"
              max="5000"
              className="border w-full text-center border-gray-300 p-3"
              onChange={onchangeValidate}
              ref={player1ScoreRef}
            ></input>
            {errors.player1 && (
              <p className="text-red-500 text-sm mt-1">{errors.player1}</p>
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
              name="player2Score"
              min="0"
              max="5000"
              className="border w-full text-center border-gray-300 p-3"
              onChange={onchangeValidate}
              ref={player2ScoreRef}
            ></input>
            {errors.player2 && (
              <p className="text-red-500 text-sm mt-1">{errors.player2}</p>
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
    <div className="mt-12 flex justify-end">
      <button
        type="submit"
        className={`bg-blue-500 text-white px-4 py-2 rounded ${errors.player1 || errors.player2 ? 'opacity-50 cursor-not-allowed' : ''}`}
        disabled={!!errors.player1 || !!errors.player2}
      >
        Soumettre les scores
      </button>
    </div>
    </>
  );
}
