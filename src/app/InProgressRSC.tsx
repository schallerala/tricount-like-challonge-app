import { auth } from "@/auth";
import { getAuthParticipant } from "@/auth/participant";
import {
  getOpenMatchForParticipant,
  submitScore,
} from "@/data-access/challonge/matches";
import { getParticipantDetails } from "@/data-access/challonge/participants";
import { env } from "@/private-env";
import "server-only";
import { InProgressVersusTable } from "./InProgressVersusTable";
import { MapPinIcon, RefreshCw } from "lucide-react";
import { Type } from "@sinclair/typebox/type";
import { Value } from "@sinclair/typebox/value";
import { revalidatePath } from "next/cache";
import { Button } from "@mantine/core";

export async function InProgressRSC() {
  const session = await auth();

  if (!session?.user) {
    return null; // or redirect to login
  }

  const matches = await getOpenMatchForParticipant(
    env.NEXT_PUBLIC_CHALLONGE_TOURNAMENT_ID,
    (await getAuthParticipant())!.id,
  );

  const lastMatch = matches.data.toSorted((a, b) => {
    const aStartedAt = new Date(
      a.attributes.timestamps.started_at || 0,
    ).getTime();
    const bStartedAt = new Date(
      b.attributes.timestamps.started_at || 0,
    ).getTime();
    return bStartedAt - aStartedAt; // Sort by startedAt in descending order
  })[0]; // there should be only one open match per participant, so pick the first one

  const player1Id = lastMatch?.attributes.points_by_participant[0].participant_id;
  const player2Id = lastMatch?.attributes.points_by_participant[1].participant_id;

  const [player1, player2] = await Promise.all([
    getParticipantDetails(env.NEXT_PUBLIC_CHALLONGE_TOURNAMENT_ID, player1Id),
    getParticipantDetails(env.NEXT_PUBLIC_CHALLONGE_TOURNAMENT_ID, player2Id)
  ] as const);

  function findStationName(stationId: string) {
    return (
      matches.included.find((s) => s.type === "station" && s.id === stationId)
        ?.attributes.name || "Unknown Station"
    );
  }

  return (
    <section className="p-4">
      {lastMatch ? (
        <form
          action={async (formData: FormData) => {
            "use server";
            let validFormData;
            try {
              validFormData = Value.Parse(
                Type.Object({
                  player1Score: Type.Integer(),
                  player2Score: Type.Integer(),
                }),
                {
                  player1Score: formData.get("player1Score"),
                  player2Score: formData.get("player2Score"),
                },
              );
            } catch (error) {
              console.error("Invalid form data:", error);
              return;
            }

            await submitScore(
              env.NEXT_PUBLIC_CHALLONGE_TOURNAMENT_ID,
              lastMatch.id,
              {
                id: player1!.id,
                score: validFormData.player1Score,
              },
              {
                id: player2!.id,
                score: validFormData.player2Score,
              },
            );

            revalidatePath("/");
          }}
          className="w-full"
        >
          <InProgressVersusTable
            player1Props={{
              id: player1!.id,
              name: player1!.attributes.name,
            }}
            player2Props={{
              id: player2!.id,
              name: player2!.attributes.name,
            }}
          />

          {lastMatch.relationships.station && (
            <p className="mt-8 text-gray-500 flex gap-x-3">
              <MapPinIcon />
              {findStationName(lastMatch.relationships.station.data.id)}
            </p>
          )}

          <div className="mt-12 flex justify-end">
            <button
              type="submit"
              className="bg-blue-500 text-white px-4 py-2 rounded"
            >
              Soumettre les scores
            </button>
          </div>
        </form>
      ) : (
        <>
          <p className="mb-2">Aucun match en cours.</p>
          <Button
            onClick={async () => {
              "use server";
              revalidatePath("/");
            }}
          >
            <RefreshCw className="text-white" />
          </Button>
        </>
      )}
    </section>
  );
}
