import "server-only";
import { Type } from "@sinclair/typebox/type";

import {
  getAccessToken as getCachedAccessToken,
  setAccessToken as setCachedAccessToken,
} from "./utils/token-memory-store";
import { env } from "@/private-env";
import { Value } from "@sinclair/typebox/value";

const challongeOauthTokenResponseSchema = Type.Object({
  access_token: Type.String(),
  token_type: Type.Literal("Bearer"),
  expires_in: Type.Integer({ minimum: 0 }),
  scope: Type.String(),
});

export async function getAccessToken() {
  const cachedAccessToken = await getCachedAccessToken();
  if (cachedAccessToken) {
    return cachedAccessToken;
  }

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

  if (!response.ok) {
    throw new Error(`Failed to fetch access token: ${response.statusText}`);
  }

  const { access_token, expires_in } = Value.Parse(
    challongeOauthTokenResponseSchema,
    await response.json(),
  );

  console.log("Fetched new access token ✅");

  await setCachedAccessToken(access_token, expires_in * 1000); // Convert seconds to milliseconds

  return access_token;
}
