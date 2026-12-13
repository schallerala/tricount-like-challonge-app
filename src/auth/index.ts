import "server-only";
import NextAuth, { type DefaultSession } from "next-auth";
import "next-auth/jwt";
import Credentials from "next-auth/providers/credentials";
import { Type, TypeBoxError } from "@sinclair/typebox/type";
import { Value } from "@sinclair/typebox/value";
import { getParticipantDetails } from "@/data-access/challonge/participants";

declare module "next-auth" {
  interface User {
    tournamentId?: string;
  }

  interface Session {
    user: {
      id?: string;
      tournamentId?: string;
    } & DefaultSession["user"];
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    tournamentId?: string;
  }
}

export const SignInSchema = Type.Object({
  participantId: Type.Integer({ minimum: 10 }),
  tournamentId: Type.String(),
});

export const { handlers, signIn, signOut, auth } = NextAuth({
  trustHost: true,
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

          // return JSON object with the user data
          return {
            id: participant.id,
            name: participant.attributes.name,
            tournamentId,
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
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.tournamentId = user.tournamentId;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        const userId = token.id ?? token.sub;
        if (userId) {
          session.user.id = userId;
        }
        session.user.tournamentId = token.tournamentId;
      }
      return session;
    },
  },
});
