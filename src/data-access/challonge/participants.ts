import "server-only";
import { getAccessToken } from "./auth";
import { Type } from "@sinclair/typebox/type";
import { Value } from "@sinclair/typebox/value";
import { cache } from "react";
import { getParticipantsOfTournament, setParticipantsOfTournament } from "./utils/participants-memory-store";

export const ParticipantSchema = Type.Object({
  id: Type.String(),
  type: Type.Literal("participant"),
  attributes: Type.Object({
    seed: Type.Integer(),
    tournament_id: Type.Integer(),
    name: Type.String(),
  }),
});

export const ParticipantsResponseSchema = Type.Object({
  data: Type.Array(ParticipantSchema),
});

export const getParticipants = cache(async (tournamentId: string, refreshParticipants = false) => {
  if (!tournamentId) {
    throw new Error("Tournament ID is required to fetch participants.");
  }

  if (!refreshParticipants) {
    const cachedParticipants = await getParticipantsOfTournament(tournamentId);
    if (cachedParticipants) {
      return cachedParticipants;
    }
  }

  console.log("Getting participants from Challonge API...");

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

  const participants = Value.Parse(ParticipantsResponseSchema, await response.json());

  // Cache participants for 5 minutes
  await setParticipantsOfTournament(tournamentId, participants, 5 * 60 * 1000);

  return participants;
});

export async function getParticipantDetails(tournamentId: string, participantId?: string | number) {
  if (!participantId) {
    return null;
  }

  const participants = await getParticipants(tournamentId);

  const participantIdStr = String(participantId);

  return participants.data.find(p => p.id === participantIdStr) || null;
}
