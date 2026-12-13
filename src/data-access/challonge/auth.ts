import "server-only";
import { Type } from "@sinclair/typebox/type";

import {
  getAccessToken as getCachedAccessToken,
  setAccessToken as setCachedAccessToken,
} from "./utils/token-memory-store";
import { env } from "@/private-env";
import { Value } from "@sinclair/typebox/value";
import { assertChallongeResponseOk } from "./errors";

const ChallongeOauthTokenResponseSchema = Type.Object({
  access_token: Type.String(),
  token_type: Type.Literal("Bearer"),
  expires_in: Type.Integer({ minimum: 0, description: "Seconds until expiration" }),
  scope: Type.String(),
  created_at: Type.Integer({ minimum: 0, description: "Unix timestamp" }),
});

const TOKEN_EXPIRY_SAFETY_MARGIN_SECONDS = 60;

let pendingTokenPromise: Promise<string> | null = null;

async function fetchNewAccessToken(): Promise<string> {
  console.log("No cached access token found, fetching a new one...");

  // If no cached token, fetch a new one
  const response = await fetch("https://api.challonge.com/oauth/token", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8",
    },
    body: new URLSearchParams({
      client_id: env.CHALLONGE_CLIENT_ID,
      client_secret: env.CHALLONGE_CLIENT_SECRET,
      grant_type: "client_credentials",
      scope:
        "me matches:write tournaments:read matches:read participants:read stations:read",
    }),
  });

  assertChallongeResponseOk(response, "Failed to fetch access token");

  const { access_token, expires_in } = Value.Parse(
    ChallongeOauthTokenResponseSchema,
    await response.json(),
  );

  console.log("Fetched new access token ✅");

  const ttlMs = Math.max(
    (expires_in - TOKEN_EXPIRY_SAFETY_MARGIN_SECONDS) * 1000,
    0,
  );

  if (ttlMs > 0) {
    await setCachedAccessToken(access_token, ttlMs);
  }

  return access_token;
}

export async function getAccessToken() {
  const cachedAccessToken = await getCachedAccessToken();
  if (cachedAccessToken) {
    return cachedAccessToken;
  }

  if (pendingTokenPromise) {
    return pendingTokenPromise;
  }

  pendingTokenPromise = fetchNewAccessToken().finally(() => {
    pendingTokenPromise = null;
  });

  return pendingTokenPromise;
}
