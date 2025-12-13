import "server-only";
import { auth } from "@/auth";
import { getParticipants } from "@/data-access/challonge/participants";

export async function getAuthParticipant(tournamentId: string) {
  const session = await auth();

  if (!session?.user) {
    return null;
  }

  const allParticipants = await getParticipants(
    tournamentId,
  );
  return allParticipants.data.find(
    (p) => p.attributes.name === session.user!.name,
  );
}
