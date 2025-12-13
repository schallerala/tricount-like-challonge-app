"use server";

import { Static } from "@sinclair/typebox";
import { createCache } from "cache-manager";
import { createKeyv } from "cacheable";
import { ParticipantsResponseSchema } from "../participants";
import { Value } from "@sinclair/typebox/value";

const memoryCache = createCache({
  stores: [createKeyv({ lruSize: 100 })],
});

export async function getParticipantsOfTournament(tournamentId: string): Promise<Static<typeof ParticipantsResponseSchema> | null> {
  const unknownParticipants = await memoryCache.get<unknown>(`participants-${tournamentId}`)

  if (Value.Check(ParticipantsResponseSchema, unknownParticipants)) {
    return unknownParticipants;
  }

  memoryCache.del(`participants-${tournamentId}`);

  return null;
}

export async function setParticipantsOfTournament(tournamentId: string, participants: Static<typeof ParticipantsResponseSchema>, ttlInMs: number) {
  return memoryCache.set(`participants-${tournamentId}`, participants, ttlInMs);
}
