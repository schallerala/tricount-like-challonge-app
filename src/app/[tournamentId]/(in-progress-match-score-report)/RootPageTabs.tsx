"use client";

import { Tabs } from "@mantine/core";
import { useParams } from "next/navigation";

export function RootPageTabs({
  inProgressChildren,
}: {
  inProgressChildren: React.ReactNode;
}) {
  const { tournamentId } = useParams<{tournamentId: string }>()

  return (
    <Tabs defaultValue="in-progress">
      <Tabs.List justify="center">
        <Tabs.Tab value="in-progress">En cours</Tabs.Tab>
        <Tabs.Tab value="challonge">Vue d&apos;ensemble</Tabs.Tab>
      </Tabs.List>

      <Tabs.Panel value="in-progress">
        <div className="p-4">
          <h2 className="text-xl font-bold">En cours</h2>
          {inProgressChildren}
        </div>
      </Tabs.Panel>
      <Tabs.Panel value="challonge">
        <div className="p-4">
          <h2 className="text-xl font-bold">Vue d&apos;ensemble</h2>
          <p className="mb-4">
            Retrouvez l&apos;ensemble des matchs et le tableau avec{" "}
            <a
              className="text-blue-500 hover:underline"
              href={`https://challonge.com/${tournamentId}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              ce lien
            </a>
          </p>
        </div>
      </Tabs.Panel>
    </Tabs>
  );
}
