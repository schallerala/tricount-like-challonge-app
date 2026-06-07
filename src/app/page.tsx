import { getTournaments } from "@/data-access/challonge/tournaments";
import { Button } from "@mantine/core";
import { revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import Link from "next/link";

export const dynamic = 'force-dynamic';

export default async function TournamentPage() {
  const tournaments = await getTournaments();

  return (
    <section>
      <header className="my-4 border-b border-gray-200">
        <h1 className="text-center text-2xl font-bold">Quel tournoi participes-tu?</h1>
      </header>
      <main className="flex flex-col items-center justify-center gap-4 px-4">
        {tournaments.data.map((tournament) => (
          <Button key={tournament.id} fullWidth size="lg" variant="outline" href={`/${tournament.attributes.url}`} component={Link}>
            {tournament.attributes.name}
          </Button>
        ))}
      </main>
    </section>
  );
}