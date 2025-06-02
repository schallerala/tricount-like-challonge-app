import "server-only";
import { Type } from "@sinclair/typebox/type";

export const stationSchema = Type.Object({
  id: Type.String(),
  type: Type.Literal("station"),
  attributes: Type.Object({
    name: Type.String(),
  }),
});
