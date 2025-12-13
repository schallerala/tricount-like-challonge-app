import { auth, signOut } from "@/auth";
import { LogOut } from "lucide-react";
import { redirect } from "next/navigation";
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
    return redirect(`/${tournamentId}/login`);
  }

  return (
    <section>
      <header className="p-4 border-b border-gray-200 relative">
        <p className="text-gray-500">Equipe</p>
        <h1 className="text-2xl font-bold">{session.user.name}</h1>
        <form
          className="absolute right-5 top-[50%] transform-[translateY(-50%)]"
          action={async () => {
            "use server";
            return signOut({ redirectTo: `/` });
          }}
        >
          <button type="submit">
            <LogOut />
          </button>
        </form>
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
