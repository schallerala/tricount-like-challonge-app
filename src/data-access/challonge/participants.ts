import "server-only";
import { getAccessToken } from "./auth";
import { Static } from "@sinclair/typebox";
import { Type } from "@sinclair/typebox/type";
import { Value } from "@sinclair/typebox/value";
import { cache } from "react";
import {
  deleteParticipantsEtagEntry,
  getParticipantsEtagEntry,
  getParticipantsOfTournament,
  setParticipantsEtagEntry,
  setParticipantsOfTournament,
} from "./utils/participants-memory-store";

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

const ParticipantsPageResponseSchema = Type.Object({
  data: Type.Array(ParticipantSchema),
  links: Type.Optional(
    Type.Object({
      next: Type.Optional(Type.Union([Type.String(), Type.Null()])),
    }),
  ),
});

type ParticipantsResponse = Static<typeof ParticipantsResponseSchema>;

const PARTICIPANTS_CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes
const MAX_PAGES = 10;

const pendingParticipantRequests = new Map<
  string,
  Promise<ParticipantsResponse>
>();

async function fetchParticipantsFromChallonge(
  tournamentId: string,
  useConditionalEtag: boolean,
): Promise<ParticipantsResponse> {
  console.log("Getting participants from Challonge API...");

  const accessToken = await getAccessToken();
  const baseHeaders: Record<string, string> = {
    "Authorization-Type": "v2",
    Authorization: `Bearer ${accessToken}`,
    "Content-Type": "application/vnd.api+json",
    Accept: "application/json",
  };

  const etagEntry = useConditionalEtag
    ? getParticipantsEtagEntry(tournamentId)
    : null;
  const firstPageHeaders: Record<string, string> = { ...baseHeaders };
  if (etagEntry?.etag) {
    firstPageHeaders["If-None-Match"] = etagEntry.etag;
  }

  const firstPageUrl = `https://api.challonge.com/v2.1/tournaments/${tournamentId}/participants.json?${new URLSearchParams(
    { per_page: "100" },
  )}`;

  const firstResponse = await fetch(firstPageUrl, {
    headers: firstPageHeaders,
  });

  if (firstResponse.status === 304 && etagEntry) {
    await setParticipantsOfTournament(
      tournamentId,
      etagEntry.data,
      PARTICIPANTS_CACHE_TTL_MS,
    );
    return etagEntry.data;
  }

  if (!firstResponse.ok) {
    throw new Error(
      `Failed to fetch participants: ${firstResponse.statusText}`,
    );
  }

  const firstPageEtag = firstResponse.headers.get("etag");
  const firstPage = Value.Parse(
    ParticipantsPageResponseSchema,
    await firstResponse.json(),
  );

  const allParticipants = [...firstPage.data];
  let nextLink = firstPage.links?.next ?? null;
  let pageCount = 1;

  while (nextLink && pageCount < MAX_PAGES) {
    const nextUrl = new URL(nextLink, "https://api.challonge.com").toString();
    const pageResponse = await fetch(nextUrl, {
      headers: baseHeaders,
    });

    if (!pageResponse.ok) {
      throw new Error(
        `Failed to fetch participants: ${pageResponse.statusText}`,
      );
    }

    const page = Value.Parse(
      ParticipantsPageResponseSchema,
      await pageResponse.json(),
    );
    allParticipants.push(...page.data);
    nextLink = page.links?.next ?? null;
    pageCount += 1;
  }

  const participants: ParticipantsResponse = { data: allParticipants };

  if (pageCount === 1 && !nextLink && firstPageEtag) {
    setParticipantsEtagEntry(tournamentId, {
      etag: firstPageEtag,
      data: participants,
    });
  } else {
    deleteParticipantsEtagEntry(tournamentId);
  }

  await setParticipantsOfTournament(
    tournamentId,
    participants,
    PARTICIPANTS_CACHE_TTL_MS,
  );

  return participants;
}

export const getParticipants = cache(
  async (tournamentId: string, refreshParticipants = false) => {
    if (!tournamentId) {
      throw new Error("Tournament ID is required to fetch participants.");
    }

    if (!refreshParticipants) {
      const cachedParticipants =
        await getParticipantsOfTournament(tournamentId);
      if (cachedParticipants) {
        return cachedParticipants;
      }

      const pendingRequest = pendingParticipantRequests.get(tournamentId);
      if (pendingRequest) {
        return pendingRequest;
      }
    }

    const requestPromise = fetchParticipantsFromChallonge(
      tournamentId,
      !refreshParticipants,
    ).finally(() => {
      if (pendingParticipantRequests.get(tournamentId) === requestPromise) {
        pendingParticipantRequests.delete(tournamentId);
      }
    });

    pendingParticipantRequests.set(tournamentId, requestPromise);

    return requestPromise;
  },
);

export async function getParticipantDetails(tournamentId: string, participantId?: string | number) {
  if (!participantId) {
    return null;
  }

  const participants = await getParticipants(tournamentId);

  const participantIdStr = String(participantId);

  return participants.data.find(p => p.id === participantIdStr) || null;
}
