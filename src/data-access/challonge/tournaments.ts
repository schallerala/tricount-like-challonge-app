import "server-only";
import { unstable_cache } from "next/cache";
import { getAccessToken } from "./auth";
import { assertChallongeResponseOk } from "./errors";
import { Static } from "@sinclair/typebox";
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

type TournamentsResponse = Static<typeof TournamentsResponseSchema>;

const tournamentsEtagCache = new Map<
  string,
  { etag: string; data: TournamentsResponse }
>();

async function fetchTournamentsFromChallonge(
  onlyInProgress: boolean,
): Promise<TournamentsResponse> {
  const cacheKey = onlyInProgress ? "in_progress" : "all";
  const params = new URLSearchParams({ per_page: "100" });
  if (onlyInProgress) {
    params.set("state", "in_progress");
  }

  const cachedEntry = tournamentsEtagCache.get(cacheKey);
  const headers: Record<string, string> = {
    "Authorization-Type": "v2",
    Authorization: `Bearer ${await getAccessToken()}`,
    "Content-Type": "application/vnd.api+json",
    Accept: "application/json",
  };

  if (cachedEntry?.etag) {
    headers["If-None-Match"] = cachedEntry.etag;
  }

  const response = await fetch(
    `https://api.challonge.com/v2.1/tournaments.json?${params}`,
    {
      headers,
    },
  );

  if (response.status === 304 && cachedEntry) {
    return cachedEntry.data;
  }

  assertChallongeResponseOk(response, "Failed to fetch tournaments");

  const body = await response.json();
  const parsed = Value.Parse(TournamentsResponseSchema, body);

  const etag = response.headers.get("etag");
  if (etag) {
    tournamentsEtagCache.set(cacheKey, { etag, data: parsed });
  }

  return parsed;
}

const getCachedInProgressTournaments = unstable_cache(
  () => fetchTournamentsFromChallonge(true),
  ["challonge-tournaments", "in_progress"],
  {
    tags: ["tournaments"],
    revalidate: 300,
  },
);

const getCachedAllTournaments = unstable_cache(
  () => fetchTournamentsFromChallonge(false),
  ["challonge-tournaments", "all"],
  {
    tags: ["tournaments"],
    revalidate: 300,
  },
);

export async function getTournaments(onlyInProgress = true) {
  return onlyInProgress
    ? getCachedInProgressTournaments()
    : getCachedAllTournaments();
}
