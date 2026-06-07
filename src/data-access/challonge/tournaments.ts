import "server-only";
import { getAccessToken } from "./auth";
import { Type } from "@sinclair/typebox/type";
import { Value } from "@sinclair/typebox/value";

const TournamentSchema = Type.Object({
  id: Type.String(),
  type: Type.Literal("tournament"),
  attributes: Type.Object({
    tournament_type: Type.String(),
    url: Type.String({description: "The URL slug of the tournament" }),
    name: Type.String(),
    state: Type.Union([
      Type.Literal("pending"),
      Type.Literal("underway"),
      Type.Literal("complete"),
      Type.Literal("awaiting_review"),
    ]),
    timestamps: Type.Object({
      starts_at: Type.Union([Type.String(), Type.Null()]), // ISO 8601 date string (example: 2025-06-02T14:39:07.853Z) or null
      started_at: Type.Union([Type.String(), Type.Null()]), // ISO 8601 date string (example: 2025-06-02T14:39:07.853Z) or null
      created_at: Type.Union([Type.String(), Type.Null()]), // ISO 8601 date string (example: 2025-06-02T14:39:07.853Z) or null
      updated_at: Type.Union([Type.String(), Type.Null()]), // ISO 8601 date string (example: 2025-06-02T14:39:07.853Z) or null
      completed_at: Type.Union([Type.String(), Type.Null()]), // ISO 8601 date string (example: 2025-06-02T14:39:07.853Z) or null
    }),
  }),
});

const TournamentsResponseSchema = Type.Object({
  data: Type.Array(TournamentSchema),
});

export async function getTournaments(onlyInProgress = true) {
  const response = await fetch(
    onlyInProgress
      ? `https://api.challonge.com/v2.1/tournaments.json?${new URLSearchParams({state: "in_progress"})}`
      : `https://api.challonge.com/v2.1/tournaments.json`,
    {
      headers: {
        "Authorization-Type": "v2",
        Authorization: `Bearer ${await getAccessToken()}`,
        "Content-Type": "application/vnd.api+json",
        Accept: "application/json",
      },
      cache: 'force-cache',
      next: {
        tags: ['tournaments']
      }
    },
  );

  if (!response.ok) {
    throw new Error(`Failed to fetch matches: ${response.statusText}`);
  }

  const body = await response.json()

  return Value.Parse(TournamentsResponseSchema, body);
}
