import type { ReactNode } from "react";
import { Button } from "@mantine/core";
import { CHALLONGE_RATE_LIMIT_MESSAGE } from "@/data-access/challonge/errors";

export function ChallongeRateLimitNotice({
  children,
}: {
  children?: ReactNode;
}) {
  return (
    <div className="w-full space-y-4">
      <div
        role="alert"
        className="rounded-md border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800"
      >
        <p className="font-semibold">Service temporairement indisponible</p>
        <p className="mt-1">{CHALLONGE_RATE_LIMIT_MESSAGE}</p>
      </div>
      {children}
      <Button
        component="a"
        href="/api/logoutAndAuthIntoOtherTournament"
        fullWidth
        size="lg"
        color="red"
        variant="light"
      >
        Réinitialiser la connexion et revenir à l&apos;accueil
      </Button>
    </div>
  );
}
