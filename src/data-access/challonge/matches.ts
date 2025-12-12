import "server-only";
import { getAccessToken } from "./auth";
import { Type } from "@sinclair/typebox/type";
import { Value } from "@sinclair/typebox/value";
import { ParticipantSchema } from "./participants";
import { StationSchema } from "./stations";

const MatchSchema = Type.Object({
  id: Type.String(),
  type: Type.Literal("match"),
  attributes: Type.Object({
    state: Type.Union([
      Type.Literal("open"),
      Type.Literal("complete"),
      Type.Literal("pending"),
    ]),
    round: Type.Integer(),
    scores: Type.String(), // Something like "X - Y",
    score_in_sets: Type.Array(Type.Tuple([Type.Integer(), Type.Integer()])), // e.g. [2, 1] for sets
    points_by_participant: Type.Array(
      Type.Object({
        participant_id: Type.Integer(),
        scores: Type.Array(Type.Integer()),
      }),
    ),
    timestamps: Type.Object({
      started_at: Type.Union([Type.String(), Type.Null()]), // ISO 8601 date string (example: 2025-06-02T14:39:07.853Z) or null
      created_at: Type.Union([Type.String(), Type.Null()]), // ISO 8601 date string (example: 2025-06-02T14:39:07.853Z) or null
      updated_at: Type.Union([Type.String(), Type.Null()]), // ISO 8601 date string (example: 2025-06-02T14:39:07.853Z) or null
      underway_at: Type.Union([Type.String(), Type.Null()]), // ISO 8601 date string (example: 2025-06-02T14:39:07.853Z) or null
    }),
    winner_id: Type.Union([Type.Null(), Type.Integer()]),
  }),
  relationships: Type.Object({
    // player1: Type.Object({
    //   data: Type.Object({
    //     id: Type.String(),
    //     type: Type.Literal("participant"),
    //   }),
    // }),
    // player2: Type.Object({
    //   data: Type.Object({
    //     id: Type.String(),
    //     type: Type.Literal("participant"),
    //   }),
    // }),
    station: Type.Optional(
      Type.Object({
        data: Type.Object({
          id: Type.String(),
          type: Type.Literal("station"),
        }),
      }),
    ),
  }),
});

const MatchesResponseSchema = Type.Object({
  data: Type.Array(MatchSchema),
  included: Type.Array(Type.Union([StationSchema])),
});

export async function getOpenMatchForParticipant(
  tournamentId: string,
  participantId: string,
) {
  const response = await fetch(
    `https://api.challonge.com/v2.1/tournaments/${tournamentId}/matches.json?${new URLSearchParams(
      { state: "open", participant_id: participantId },
    )}`,
    {
      headers: {
        "Authorization-Type": "v2",
        Authorization: `Bearer ${await getAccessToken()}`,
        "Content-Type": "application/vnd.api+json",
        Accept: "application/json",
      },
    },
  );

  if (!response.ok) {
    throw new Error(`Failed to fetch matches: ${response.statusText}`);
  }

  return Value.Parse(MatchesResponseSchema, await response.json());
}

export async function submitScore(
  tournamentId: string,
  matchId: string,
  player1: { id: string; score: number },
  player2: { id: string; score: number },
) {
  const player1Advancing = player1.score > player2.score;
  const player2Advancing = player1.score < player2.score;

  const response = await fetch(
    `https://api.challonge.com/v2.1/tournaments/${tournamentId}/matches/${matchId}.json`,
    {
      method: "PUT",
      headers: {
        "Authorization-Type": "v2",
        Authorization: `Bearer ${await getAccessToken()}`,
        "Content-Type": "application/vnd.api+json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        data: {
          type: "Match",
          attributes: {
            match: [
              {
                participant_id: player1.id,
                score_set: player1.score.toString(),
                advancing: player1Advancing,
              },
              {
                participant_id: player2.id,
                score_set: player2.score.toString(),
                advancing: player2Advancing,
              },
            ],
          },
        },
      }),
    },
  );

  if (!response.ok) {
    throw new Error(`Failed to submit score: ${response.statusText}`);
  }

  console.log("Score submitted successfully:", await response.json());
}
