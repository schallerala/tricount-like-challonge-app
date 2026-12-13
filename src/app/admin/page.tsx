import { clearParticipantsCache } from "@/data-access/challonge/utils/participants-memory-store";
import { Button } from "@mantine/core";
import { revalidateTag } from "next/cache";
import { redirect } from "next/navigation";

export default async function TournamentsAdminPage() {
  return (
    <form
      action={async () => {
        "use server";
        revalidateTag("tournaments");
        await clearParticipantsCache();

        redirect("/");
      }}
    >
      <Button type="submit" variant="outline">
        Refresh tournaments &amp; participants
      </Button>
    </form>
  );
}