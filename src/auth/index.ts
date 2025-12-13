import "server-only";
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { Type, TypeBoxError } from "@sinclair/typebox/type";
import { Value } from "@sinclair/typebox/value";
import { getParticipantDetails } from "@/data-access/challonge/participants";

export const SignInSchema = Type.Object({
  participantId: Type.Integer({ minimum: 10 }),
  tournamentId: Type.String(),
});

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Credentials({
      credentials: {
        participantId: {},
        tournamentId: {},
      },
      authorize: async (credentials) => {
        try {
          const { participantId, tournamentId } = Value.Parse(SignInSchema, credentials);

          // check if part of the participants of the tournament
          const participant = await getParticipantDetails(tournamentId, participantId);

          if (!participant) {
            throw new Error("Not found participant");
          }

          debugger;

          // return JSON object with the user data
          return {
            id: participant.id,
            name: participant.attributes.name,
            tournamentId: participant.attributes.tournament_id,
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
