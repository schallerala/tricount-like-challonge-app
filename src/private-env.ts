import "server-only";
import { Type } from "@sinclair/typebox/type";
import { Value } from "@sinclair/typebox/value";

const envSchema = Type.Object({
  CHALLONGE_CLIENT_ID: Type.String(),
  CHALLONGE_CLIENT_SECRET: Type.String(),
  NEXT_PUBLIC_CHALLONGE_TOURNAMENT_ID: Type.String(),
});

export const env = (() => {
  try {
    return Value.Parse(envSchema, process.env);
  } catch (e) {
    console.error("Environment variables validation failed:", e);
    throw new Error("Invalid environment variables " + JSON.stringify(e));
  }
})();
