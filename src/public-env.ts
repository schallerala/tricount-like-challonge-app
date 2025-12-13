import { Type } from "@sinclair/typebox/type";
import { Value } from "@sinclair/typebox/value";

const EnvSchema = Type.Object({
  // foobar: Type.String(),
});

export const env = Value.Parse(EnvSchema, {
  // foobar: process.env.foobar,
});
