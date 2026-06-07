import { redirect } from 'next/navigation';

import { auth } from "@/auth";

export default async function TournamentIdLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ tournamentId: string }>
}>) {
  const session = await auth();
  const { tournamentId } = await params;

  if (!session?.user) {
    return redirect(`/${tournamentId}/login`);
  }

  return (
    <>
      {children}
    </>
  )
}