import { redirect } from "next/navigation";

import { auth } from "@/auth";

export default async function InProgressMatchScoreReportLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ tournamentId: string }>;
}>) {
  const session = await auth();
  const { tournamentId } = await params;

  if (!session?.user) {
    redirect(`/${tournamentId}/login`);
  }

  if (session.user.tournamentId !== tournamentId) {
    redirect(
      `/api/logoutAndAuthIntoOtherTournament?${new URLSearchParams({ tournamentId })}`,
    );
  }

  return <>{children}</>;
}
