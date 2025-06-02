import "server-only";
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { Type, TypeBoxError } from "@sinclair/typebox/type";
import { Value } from "@sinclair/typebox/value";
import { getParticipants } from "@/data-access/challonge/participants";
import { env } from "@/public-env";

export const signInSchema = Type.Object({
  participantId: Type.Integer({ minimum: 10 }),
});

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Credentials({
      credentials: {
        participantId: {},
      },
      authorize: async (credentials) => {
        try {
          const { participantId } = Value.Parse(signInSchema, credentials);

          // check if part of the participants of the tournament
          const allParticipants = await getParticipants(
            env.NEXT_PUBLIC_CHALLONGE_TOURNAMENT_ID,
          );
          const participant = allParticipants.data.find(
            (p) => p.id === participantId.toString(),
          );

          if (!participant) {
            throw new Error("Not found participant");
          }

          // return JSON object with the user data
          return {
            id: participant.id,
            name: participant.attributes.name,
          };
        } catch (error) {
          if (error instanceof TypeBoxError) {
            // Return `null` to indicate that the credentials are invalid
            return null;
          }

          throw error;
        }
      },
    }),
  ],
});
