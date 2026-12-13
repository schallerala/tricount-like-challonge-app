import "server-only";

import {redirect} from 'next/navigation';

import { auth } from "@/auth";
import { getParticipants } from "@/data-access/challonge/participants";

export async function getAuthParticipant(tournamentId: string) {
  const session = await auth();

  if (!session?.user) {
    return null;
  }

  if (session.user.tournamentId !== tournamentId) {
    redirect(
      `/api/logoutAndAuthIntoOtherTournament?${new URLSearchParams({ tournamentId })}`,
    );
  }

  const allParticipants = await getParticipants(tournamentId);
  const foundParticipant = allParticipants.data.find(
    (p) => p.id === session.user.id,
  );

  if (!foundParticipant) {
    redirect(
      `/api/logoutAndAuthIntoOtherTournament?${new URLSearchParams({ tournamentId })}`,
    );
  }

  return foundParticipant;
}
