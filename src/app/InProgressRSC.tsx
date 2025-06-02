import { auth } from "@/auth";
import { getAuthParticipant } from "@/auth/participant";
import {
  getOpenMatchForParticipant,
  submitScore,
} from "@/data-access/challonge/matches";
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
      a.attributes.timestamps.startedAt || 0,
    ).getTime();
    const bStartedAt = new Date(
      b.attributes.timestamps.startedAt || 0,
    ).getTime();
    return bStartedAt - aStartedAt; // Sort by startedAt in descending order
  })[0];

  function findParticipantName(participantId: string) {
    return (
      matches.included.find(
        (p) => p.type === "participant" && p.id === participantId,
      )?.attributes.name || "Unknown Participant"
    );
  }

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
                id: lastMatch.relationships.player1.data.id,
                score: validFormData.player1Score,
              },
              {
                id: lastMatch.relationships.player2.data.id,
                score: validFormData.player2Score,
              },
            );

            revalidatePath("/");
          }}
          className="w-full"
        >
          <InProgressVersusTable
            player1Props={{
              id: lastMatch.relationships.player1.data.id,
              name: findParticipantName(
                lastMatch.relationships.player1.data.id,
              ),
            }}
            player2Props={{
              id: lastMatch.relationships.player2.data.id,
              name: findParticipantName(
                lastMatch.relationships.player2.data.id,
              ),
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
              Submit Scores
            </button>
          </div>
        </form>
      ) : (
        <>
          <p className="mb-2">No matches in progress.</p>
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
