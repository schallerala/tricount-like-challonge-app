import { ChallongeRateLimitNotice } from "@/app/ChallongeRateLimitNotice";
import { auth } from "@/auth";
import { getAuthParticipant } from "@/auth/participant";
import {
  CHALLONGE_RATE_LIMIT_MESSAGE,
  isChallongeRateLimitError,
} from "@/data-access/challonge/errors";
import {
  getOpenMatchForParticipant,
  submitScore,
} from "@/data-access/challonge/matches";
import { getParticipantDetails } from "@/data-access/challonge/participants";
import "server-only";
import { InProgressVersusTable } from "./InProgressVersusTable";
import {
  parseScoreFormData,
  type SubmitScoreState,
} from "./score-validation";
import { RefreshCw } from "lucide-react";
import { revalidatePath } from "next/cache";
import { Button } from "@mantine/core";

export type { SubmitScoreState };

export async function InProgressRSC({
  tournamentId,
}: {
  tournamentId: string;
}) {
  const session = await auth();

  if (!session?.user) {
    return null;
  }

  let matches: Awaited<ReturnType<typeof getOpenMatchForParticipant>>;
  let lastMatch: (typeof matches)["data"][number] | undefined;
  let player1: Awaited<ReturnType<typeof getParticipantDetails>> = null;
  let player2: Awaited<ReturnType<typeof getParticipantDetails>> = null;

  try {
    const authParticipant = await getAuthParticipant(tournamentId);
    if (!authParticipant) {
      return null;
    }

    matches = await getOpenMatchForParticipant(
      tournamentId,
      authParticipant.id,
    );

    lastMatch = matches.data.toSorted((a, b) => {
      const aStartedAt = new Date(
        a.attributes.timestamps.started_at || 0,
      ).getTime();
      const bStartedAt = new Date(
        b.attributes.timestamps.started_at || 0,
      ).getTime();
      return bStartedAt - aStartedAt; // Sort by startedAt in descending order
    })[0]; // there should be only one open match per participant, so pick the first one

    const player1Id =
      lastMatch?.attributes.points_by_participant[0]?.participant_id;
    const player2Id =
      lastMatch?.attributes.points_by_participant[1]?.participant_id;

    [player1, player2] =
      player1Id != null && player2Id != null
        ? await Promise.all([
            getParticipantDetails(tournamentId, player1Id),
            getParticipantDetails(tournamentId, player2Id),
          ] as const)
        : [null, null];
  } catch (error) {
    if (isChallongeRateLimitError(error)) {
      return (
        <section className="p-4">
          <ChallongeRateLimitNotice>
            <form
              action={async () => {
                "use server";
                revalidatePath(`/${tournamentId}`);
              }}
            >
              <Button type="submit" aria-label="Rafraîchir">
                <RefreshCw className="text-white" />
              </Button>
            </form>
          </ChallongeRateLimitNotice>
        </section>
      );
    }

    throw error;
  }

  function findStationName(stationId: string) {
    return (
      matches.included.find((s) => s.type === "station" && s.id === stationId)
        ?.attributes.name || "Unknown Station"
    );
  }

  if (lastMatch && player1 && player2) {
    const matchId = lastMatch.id;
    const p1Id = player1.id;
    const p2Id = player2.id;

    async function submitMatchScore(
      _prevState: SubmitScoreState,
      formData: FormData,
    ): Promise<SubmitScoreState> {
      "use server";

      const currentSession = await auth();
      if (
        !currentSession?.user?.id ||
        currentSession.user.tournamentId !== tournamentId ||
        (currentSession.user.id !== p1Id && currentSession.user.id !== p2Id)
      ) {
        return { error: "Session invalide. Veuillez vous reconnecter." };
      }

      const parsed = parseScoreFormData(formData);
      if (!parsed.success) {
        return { error: parsed.error };
      }

      try {
        await submitScore(
          tournamentId,
          matchId,
          {
            id: p1Id,
            score: parsed.data.player1Score,
          },
          {
            id: p2Id,
            score: parsed.data.player2Score,
          },
        );
      } catch (error) {
        console.error("Failed to submit score:", error);
        if (isChallongeRateLimitError(error)) {
          return { error: CHALLONGE_RATE_LIMIT_MESSAGE };
        }

        return {
          error: "Impossible d'enregistrer les scores. Veuillez réessayer.",
        };
      }

      revalidatePath(`/${tournamentId}`);
      return { error: null };
    }

    return (
      <section className="p-4">
        <InProgressVersusTable
          submitAction={submitMatchScore}
          player1Props={{
            id: player1.id,
            name: player1.attributes.name,
          }}
          player2Props={{
            id: player2.id,
            name: player2.attributes.name,
          }}
          stationName={
            lastMatch.relationships.station
              ? findStationName(lastMatch.relationships.station.data.id)
              : undefined
          }
        />
      </section>
    );
  }

  return (
    <section className="p-4">
      <p className="mb-2">Aucun match en cours.</p>
      <form
        action={async () => {
          "use server";
          revalidatePath(`/${tournamentId}`);
        }}
      >
        <Button type="submit" aria-label="Rafraîchir">
          <RefreshCw className="text-white" />
        </Button>
      </form>
    </section>
  );
}
