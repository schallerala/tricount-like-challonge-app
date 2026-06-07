import { Button } from "@mantine/core";
import { revalidateTag } from "next/cache";
import { redirect } from "next/navigation";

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