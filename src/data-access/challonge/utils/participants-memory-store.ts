import "server-only";

import { Static } from "@sinclair/typebox";
import { createCache } from "cache-manager";
import { createKeyv } from "cacheable";
import { ParticipantsResponseSchema } from "../participants";
import { Value } from "@sinclair/typebox/value";

type ParticipantsResponse = Static<typeof ParticipantsResponseSchema>;

type ParticipantsEtagEntry = {
  etag: string;
  data: ParticipantsResponse;
};

const memoryCache = createCache({
  stores: [createKeyv({ lruSize: 100 })],
});

const etagStore = new Map<string, ParticipantsEtagEntry>();

export async function getParticipantsOfTournament(
  tournamentId: string,
): Promise<ParticipantsResponse | null> {
  const unknownParticipants = await memoryCache.get<unknown>(
    `participants-${tournamentId}`,
  );

  if (Value.Check(ParticipantsResponseSchema, unknownParticipants)) {
    return unknownParticipants;
  }

  memoryCache.del(`participants-${tournamentId}`);

  return null;
}

export async function setParticipantsOfTournament(
  tournamentId: string,
  participants: ParticipantsResponse,
  ttlInMs: number,
) {
  return memoryCache.set(`participants-${tournamentId}`, participants, ttlInMs);
}

export function getParticipantsEtagEntry(
  tournamentId: string,
): ParticipantsEtagEntry | null {
  return etagStore.get(tournamentId) ?? null;
}

export function setParticipantsEtagEntry(
  tournamentId: string,
  entry: ParticipantsEtagEntry,
) {
  etagStore.set(tournamentId, entry);
}

export function deleteParticipantsEtagEntry(tournamentId: string) {
  etagStore.delete(tournamentId);
}

export async function clearParticipantsCache() {
  etagStore.clear();
  await memoryCache.clear();
}
