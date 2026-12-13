import { auth, signOut } from "@/auth";
import { ArrowLeft, LogOut } from "lucide-react";
import Link from "next/link";
import { RootPageTabs } from "./RootPageTabs";
import { Suspense } from "react";
import { InProgressRSC } from "./InProgressRSC";

export default async function Home({
  params,
}: {
  params: Promise<{ tournamentId: string }>
}) {
  const session = await auth();

  const { tournamentId } = await params;

  if (!session?.user) {
    return null;
  }

  return (
    <section>
      <header className="p-4 border-b border-gray-200">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm text-gray-600 hover:text-gray-900 mb-2"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Changer de tournoi</span>
        </Link>
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-gray-500">Équipe</p>
            <h1 className="text-2xl font-bold">{session.user.name}</h1>
          </div>
          <form
            action={async () => {
              "use server";
              return signOut({ redirectTo: `/` });
            }}
          >
            <button
              type="submit"
              aria-label="Déconnexion"
              className="p-2 text-gray-700 hover:text-gray-900"
            >
              <LogOut />
            </button>
          </form>
        </div>
      </header>
      <main className="my-2">
        <RootPageTabs
          inProgressChildren={
            <Suspense fallback={<div>Chargement...</div>}>
              <InProgressRSC tournamentId={tournamentId} />
            </Suspense>
          }
        />
      </main>
    </section>
  );
}
