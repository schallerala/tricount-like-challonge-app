import "server-only";
import { auth } from "@/auth";
import { getParticipants } from "@/data-access/challonge/participants";
import { env } from "@/public-env";

export async function getAuthParticipant() {
  const session = await auth();

  if (!session?.user) {
    return null; // or redirect to login
  }

  const allParticipants = await getParticipants(
    env.NEXT_PUBLIC_CHALLONGE_TOURNAMENT_ID,
  );
  return allParticipants.data.find(
    (p) => p.attributes.name === session.user!.name,
  );
}
