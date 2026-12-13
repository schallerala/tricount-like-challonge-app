import "server-only";

import { Static } from "@sinclair/typebox";
import { Value } from "@sinclair/typebox/value";
import { createCache } from "cache-manager";
import { createKeyv } from "cacheable";
import { MatchesResponseSchema } from "../matches";

type MatchesResponse = Static<typeof MatchesResponseSchema>;

type OpenMatchesEtagEntry = {
  etag: string;
  data: MatchesResponse;
};

const memoryCache = createCache({
  stores: [createKeyv({ lruSize: 100 })],
});

const etagStore = new Map<string, OpenMatchesEtagEntry>();

function getCacheKey(tournamentId: string) {
  return `open-matches-${tournamentId}`;
}

export async function getCachedOpenMatches(
  tournamentId: string,
): Promise<MatchesResponse | null> {
  const unknownMatches = await memoryCache.get<unknown>(
    getCacheKey(tournamentId),
  );

  if (Value.Check(MatchesResponseSchema, unknownMatches)) {
    return unknownMatches;
  }

  memoryCache.del(getCacheKey(tournamentId));

  return null;
}

export async function setCachedOpenMatches(
  tournamentId: string,
  matches: MatchesResponse,
  ttlInMs: number,
) {
  return memoryCache.set(getCacheKey(tournamentId), matches, ttlInMs);
}

export async function invalidateCachedOpenMatches(tournamentId: string) {
  etagStore.delete(tournamentId);
  await memoryCache.del(getCacheKey(tournamentId));
}

export function getOpenMatchesEtagEntry(
  tournamentId: string,
): OpenMatchesEtagEntry | null {
  return etagStore.get(tournamentId) ?? null;
}

export function setOpenMatchesEtagEntry(
  tournamentId: string,
  entry: OpenMatchesEtagEntry,
) {
  etagStore.set(tournamentId, entry);
}

export function deleteOpenMatchesEtagEntry(tournamentId: string) {
  etagStore.delete(tournamentId);
}
