import { signOut } from "@/auth";

const TOURNAMENT_SLUG_REGEX = /^[a-zA-Z0-9_-]+$/;

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const tournamentId = requestUrl.searchParams.get("tournamentId");

  const redirectTo =
    tournamentId && TOURNAMENT_SLUG_REGEX.test(tournamentId)
      ? `/${tournamentId}/login`
      : "/";

  await signOut({ redirect: false });

  return new Response(null, {
    status: 307,
    headers: {
      Location: redirectTo,
    },
  });
}