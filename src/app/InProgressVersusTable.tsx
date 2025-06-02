"use client";

import { useRef, useState } from "react";

export type PlayerProps = {
  id: string;
  name: string;
};

export function InProgressVersusTable({
  player1Props,
  player2Props,
}: {
  player1Props: PlayerProps;
  player2Props: PlayerProps;
}) {
  const player1ScoreRef = useRef<HTMLInputElement>(null);
  const player2ScoreRef = useRef<HTMLInputElement>(null);

  const [winner, setWinner] = useState<"player1" | "tie" | "player2">("tie");

  const onchange = (
    player: "player1" | "player2",
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const score = parseInt(e.target.value, 10);

    const [player1Score, player2Score] =
      player === "player1"
        ? [score, parseInt(player2ScoreRef.current?.value || "0", 10)]
        : [parseInt(player1ScoreRef.current?.value || "0", 10), score];

    if (player1Score > player2Score) {
      setWinner("player1");
    } else if (player2Score > player1Score) {
      setWinner("player2");
    } else {
      setWinner("tie");
    }
  };

  console.log("InProgressVersusTable", winner);

  return (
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
              max="50"
              className="border w-full text-center border-gray-300 p-3"
              onChange={(e) => onchange("player1", e)}
              ref={player1ScoreRef}
            ></input>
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
              max="50"
              className="border w-full text-center border-gray-300 p-3"
              onChange={(e) => onchange("player2", e)}
              ref={player2ScoreRef}
            ></input>
          </td>
        </tr>
      </tbody>
    </table>
  );
}
