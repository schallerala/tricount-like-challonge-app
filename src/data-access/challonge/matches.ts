import "server-only";
import { getAccessToken } from "./auth";
import { Static } from "@sinclair/typebox";
import { Type } from "@sinclair/typebox/type";
import { Value } from "@sinclair/typebox/value";
import { StationSchema } from "./stations";
import {
  deleteOpenMatchesEtagEntry,
  getCachedOpenMatches,
  getOpenMatchesEtagEntry,
  invalidateCachedOpenMatches,
  setCachedOpenMatches,
  setOpenMatchesEtagEntry,
} from "./utils/matches-memory-store";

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

export const MatchesResponseSchema = Type.Object({
  data: Type.Array(MatchSchema),
  included: Type.Array(Type.Union([StationSchema])),
});

const RawMatchesPageResponseSchema = Type.Object({
  data: Type.Array(MatchSchema),
  included: Type.Optional(Type.Array(Type.Union([StationSchema]))),
  links: Type.Optional(
    Type.Object({
      next: Type.Optional(Type.Union([Type.String(), Type.Null()])),
    }),
  ),
});

type MatchesResponse = Static<typeof MatchesResponseSchema>;
type IncludedStation = Static<typeof StationSchema>;

const OPEN_MATCHES_CACHE_TTL_MS = 15 * 1000; // 15 seconds
const MAX_PAGES = 10;

const pendingOpenMatchesRequests = new Map<string, Promise<MatchesResponse>>();

async function fetchOpenMatchesFromChallonge(
  tournamentId: string,
): Promise<MatchesResponse> {
  const accessToken = await getAccessToken();
  const baseHeaders: Record<string, string> = {
    "Authorization-Type": "v2",
    Authorization: `Bearer ${accessToken}`,
    "Content-Type": "application/vnd.api+json",
    Accept: "application/json",
  };

  const etagEntry = getOpenMatchesEtagEntry(tournamentId);
  const firstPageHeaders: Record<string, string> = { ...baseHeaders };
  if (etagEntry?.etag) {
    firstPageHeaders["If-None-Match"] = etagEntry.etag;
  }

  const firstPageUrl = `https://api.challonge.com/v2.1/tournaments/${tournamentId}/matches.json?${new URLSearchParams(
    { state: "open", per_page: "100" },
  )}`;

  const firstResponse = await fetch(firstPageUrl, {
    headers: firstPageHeaders,
  });

  if (firstResponse.status === 304 && etagEntry) {
    await setCachedOpenMatches(
      tournamentId,
      etagEntry.data,
      OPEN_MATCHES_CACHE_TTL_MS,
    );
    return etagEntry.data;
  }

  if (!firstResponse.ok) {
    throw new Error(`Failed to fetch matches: ${firstResponse.statusText}`);
  }

  const firstPageEtag = firstResponse.headers.get("etag");
  const firstPage = Value.Parse(
    RawMatchesPageResponseSchema,
    await firstResponse.json(),
  );

  const allMatches = [...firstPage.data];
  const stationsById = new Map<string, IncludedStation>();
  for (const station of firstPage.included ?? []) {
    stationsById.set(station.id, station);
  }

  let nextLink = firstPage.links?.next ?? null;
  let pageCount = 1;

  while (nextLink && pageCount < MAX_PAGES) {
    const nextUrl = new URL(nextLink, "https://api.challonge.com").toString();
    const pageResponse = await fetch(nextUrl, {
      headers: baseHeaders,
    });

    if (!pageResponse.ok) {
      throw new Error(`Failed to fetch matches: ${pageResponse.statusText}`);
    }

    const page = Value.Parse(
      RawMatchesPageResponseSchema,
      await pageResponse.json(),
    );
    allMatches.push(...page.data);
    for (const station of page.included ?? []) {
      stationsById.set(station.id, station);
    }

    nextLink = page.links?.next ?? null;
    pageCount += 1;
  }

  const result: MatchesResponse = {
    data: allMatches,
    included: Array.from(stationsById.values()),
  };

  if (pageCount === 1 && !nextLink && firstPageEtag) {
    setOpenMatchesEtagEntry(tournamentId, {
      etag: firstPageEtag,
      data: result,
    });
  } else {
    deleteOpenMatchesEtagEntry(tournamentId);
  }

  await setCachedOpenMatches(tournamentId, result, OPEN_MATCHES_CACHE_TTL_MS);

  return result;
}

export async function getOpenMatchesForTournament(
  tournamentId: string,
): Promise<MatchesResponse> {
  const cachedMatches = await getCachedOpenMatches(tournamentId);
  if (cachedMatches) {
    return cachedMatches;
  }

  const pendingRequest = pendingOpenMatchesRequests.get(tournamentId);
  if (pendingRequest) {
    return pendingRequest;
  }

  const requestPromise = fetchOpenMatchesFromChallonge(tournamentId).finally(
    () => {
      if (pendingOpenMatchesRequests.get(tournamentId) === requestPromise) {
        pendingOpenMatchesRequests.delete(tournamentId);
      }
    },
  );

  pendingOpenMatchesRequests.set(tournamentId, requestPromise);

  return requestPromise;
}

export async function getOpenMatchForParticipant(
  tournamentId: string,
  participantId: string,
): Promise<MatchesResponse> {
  const allOpenMatches = await getOpenMatchesForTournament(tournamentId);
  const participantIdStr = String(participantId);

  const matchingMatches = allOpenMatches.data.filter((match) =>
    match.attributes.points_by_participant.some(
      (p) => String(p.participant_id) === participantIdStr,
    ),
  );

  return {
    data: matchingMatches,
    included: allOpenMatches.included,
  };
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

  await invalidateCachedOpenMatches(tournamentId);

  console.log("Score submitted successfully:", await response.json());
}
