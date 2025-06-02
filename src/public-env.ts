import { Type } from "@sinclair/typebox/type";
import { Value } from "@sinclair/typebox/value";

const envSchema = Type.Object({
  NEXT_PUBLIC_CHALLONGE_TOURNAMENT_ID: Type.String(),
});

export const env = Value.Parse(envSchema, {
  NEXT_PUBLIC_CHALLONGE_TOURNAMENT_ID:
    process.env.NEXT_PUBLIC_CHALLONGE_TOURNAMENT_ID,
});
