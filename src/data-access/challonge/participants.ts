import "server-only";
import { getAccessToken } from "./auth";
import { Type } from "@sinclair/typebox/type";
import { Value } from "@sinclair/typebox/value";

export const participantSchema = Type.Object({
  id: Type.String(),
  type: Type.Literal("participant"),
  attributes: Type.Object({
    seed: Type.Integer(),
    tournamentId: Type.Integer(),
    name: Type.String(),
  }),
});

const participantsResponseSchema = Type.Object({
  data: Type.Array(participantSchema),
});

export async function getParticipants(tournamentId: string) {
  const response = await fetch(
    `https://api.challonge.com/v2/tournaments/${tournamentId}/participants.json`,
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
    throw new Error(`Failed to fetch participants: ${response.statusText}`);
  }

  return Value.Parse(participantsResponseSchema, await response.json());
}
