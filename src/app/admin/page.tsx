import { getTournaments } from "@/data-access/challonge/tournaments";
import { Button } from "@mantine/core";
import { revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function TournamentsAdminPage() {

  return (
    <form
      action={async () => {
        "use server";
        revalidateTag("tournaments");

        redirect("/");
      }}
    >
      <Button type="submit" variant="outline">Refresh tournaments</Button>
    </form>
  );
}