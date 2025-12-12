import "server-only";
import { getAccessToken } from "./auth";
import { Type } from "@sinclair/typebox/type";
import { Value } from "@sinclair/typebox/value";
import { cache } from "react";

export const ParticipantSchema = Type.Object({
  id: Type.String(),
  type: Type.Literal("participant"),
  attributes: Type.Object({
    seed: Type.Integer(),
    tournament_id: Type.Integer(),
    name: Type.String(),
  }),
});

const ParticipantsResponseSchema = Type.Object({
  data: Type.Array(ParticipantSchema),
});

export const getParticipants = cache(async (tournamentId: string) => {
  const response = await fetch(
    `https://api.challonge.com/v2.1/tournaments/${tournamentId}/participants.json`,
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

  return Value.Parse(ParticipantsResponseSchema, await response.json());
});

export async function getParticipantDetails(tournamentId: string, participantId?: string | number) {
  if (!participantId) {
    return null;
  }

  const participants = await getParticipants(tournamentId);

  const participantIdStr = String(participantId);

  return participants.data.find(p => p.id === participantIdStr) || null;
}
