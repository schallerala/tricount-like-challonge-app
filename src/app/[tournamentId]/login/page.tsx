import { ChallongeRateLimitNotice } from "@/app/ChallongeRateLimitNotice";
import { signIn } from "@/auth";
import { isChallongeRateLimitError } from "@/data-access/challonge/errors";
import { getParticipants } from "@/data-access/challonge/participants";
import { Button } from "@mantine/core";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function LoginPage({
  params,
}: {
  params: Promise<{ tournamentId: string }>;
}) {
  const { tournamentId } = await params;

  let participants: Awaited<ReturnType<typeof getParticipants>>;

  try {
    participants = await getParticipants(tournamentId);
  } catch (error) {
    if (isChallongeRateLimitError(error)) {
      return (
        <section>
          <header className="my-4 border-b border-gray-200">
            <h1 className="text-center text-2xl font-bold">Qui es-tu ?</h1>
          </header>
          <main className="flex flex-col items-center justify-center gap-4 px-4">
            <ChallongeRateLimitNotice>
              <Button
                fullWidth
                size="lg"
                variant="outline"
                href="/"
                component={Link}
              >
                Retour aux tournois
              </Button>
            </ChallongeRateLimitNotice>
          </main>
        </section>
      );
    }

    throw error;
  }

  return (
    <section>
      <header className="my-4 border-b border-gray-200">
        <h1 className="text-center text-2xl font-bold">Qui es-tu ?</h1>
      </header>
      <main className="flex flex-col items-center justify-center gap-4 px-4">
        {participants.data.map((participant) => (
          <form
            key={participant.id}
            className="w-full"
            action={async (formData) => {
              "use server";
              formData.append("redirectTo", `/${tournamentId}`);
              await signIn("credentials", formData);
            }}
          >
            <input type="hidden" name="participantId" value={participant.id} />
            <input type="hidden" name="tournamentId" value={tournamentId} />
            <Button type="submit" fullWidth size="lg" variant="outline">
              {participant.attributes.name}
            </Button>
          </form>
        ))}
      </main>
    </section>
  );
}
