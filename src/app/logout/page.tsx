export default function LogoutPage() {
  return (
    <section className="p-4">
      <form
        action={async () => {
          "use server";
          const { signOut } = await import("@/auth");
          return signOut({ redirectTo: "/login" });
        }}
      >
        <button
          type="submit"
          className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
        >
          Déconnexion
        </button>
      </form>
    </section>
  );
}
