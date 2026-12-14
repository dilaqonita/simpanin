import Board from "@/components/Board";
import Landing from "@/components/Landing";
import { getUserAndItems, nameFromEmail } from "@/lib/data";

export default async function Page({ searchParams }: PageProps<"/">) {
  const { user, items } = await getUserAndItems();
  if (!user) {
    const sp = await searchParams;
    return <Landing loginFailed={sp.login === "gagal"} />;
  }
  const profileName = typeof user.user_metadata?.name === "string" ? user.user_metadata.name : null;
  return <Board name={profileName ?? nameFromEmail(user.email)} needsName={!profileName} items={items} />;
}
