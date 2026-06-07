import { signOut } from "@/auth";

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);

  const redirectTo = requestUrl.searchParams.has('tournamentId')
    ? `/${requestUrl.searchParams.get('tournamentId')}/login`
    : `/`;

  await signOut({
    redirect: true,
    redirectTo
  });
}