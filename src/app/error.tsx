"use client";

import { useEffect } from "react";
import { Button } from "@mantine/core";
import { CHALLONGE_RATE_LIMIT_MESSAGE } from "@/data-access/challonge/errors";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Unhandled application error:", error);
  }, [error]);

  const isRateLimit =
    error.name === "ChallongeRateLimitError" ||
    error.message === CHALLONGE_RATE_LIMIT_MESSAGE;

  return (
    <section>
      <header className="my-4 border-b border-gray-200 pb-4">
        <h1 className="text-center text-2xl font-bold">
          Une erreur est survenue
        </h1>
      </header>
      <main className="mx-auto flex max-w-md flex-col items-center justify-center gap-4 px-4">
        <div
          role="alert"
          className="w-full rounded-md border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          <p className="font-semibold">
            {isRateLimit
              ? "Service temporairement indisponible"
              : "Impossible de charger cette page"}
          </p>
          <p className="mt-1">
            {isRateLimit
              ? CHALLONGE_RATE_LIMIT_MESSAGE
              : "Une erreur inattendue s'est produite. Vous pouvez réessayer ou réinitialiser votre connexion pour revenir à l'accueil."}
          </p>
        </div>

        <Button onClick={() => reset()} fullWidth size="lg" variant="outline">
          Réessayer
        </Button>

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
      </main>
    </section>
  );
}
