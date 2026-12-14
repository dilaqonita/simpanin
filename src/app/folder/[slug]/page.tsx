import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import FolderView from "@/components/FolderView";
import Jadwal from "@/components/Jadwal";
import { getUserAndItems } from "@/lib/data";
import { CATEGORIES, type CategoryKey } from "@/lib/categories";

export const metadata = { title: "Folder — Simpanin" };

export default async function FolderPage({ params }: PageProps<"/folder/[slug]">) {
  const { slug } = await params;
  if (!(slug in CATEGORIES) && slug !== "semua" && slug !== "cek") notFound();

  const { user, items } = await getUserAndItems();
  if (!user) redirect("/");

  const inbox = items.filter((i) => !i.reviewed);
  const reviewed = items.filter((i) => i.reviewed);

  if (slug === "semua")
    return (
      <Suspense>
        <Jadwal items={reviewed} inboxCount={inbox.length} />
      </Suspense>
    );
  if (slug === "cek") return <FolderView category={null} items={inbox} inboxCount={inbox.length} />;

  const category = slug as CategoryKey;
  return (
    <FolderView category={category} items={reviewed.filter((i) => i.category === category)} inboxCount={inbox.length} />
  );
}
