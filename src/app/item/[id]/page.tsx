import { notFound } from "next/navigation";
import ItemForm from "@/components/ItemForm";
import { createClient } from "@/lib/supabase/server";
import type { Opportunity } from "@/lib/categories";

export const metadata = { title: "Detail info — Simpanin" };

export default async function ItemPage({ params, searchParams }: PageProps<"/item/[id]">) {
  const { id } = await params;
  const sp = await searchParams;
  const supabase = await createClient();

  const { data } = await supabase.from("opportunities").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  const item = data as Opportunity;

  let imageUrl: string | null = null;
  if (item.image_path) {
    const signed = await supabase.storage.from("screenshots").createSignedUrl(item.image_path, 60 * 60);
    imageUrl = signed.data?.signedUrl ?? null;
  }

  const mode = sp.baru === "manual" ? "manual" : !item.reviewed ? "review" : "edit";

  return (
    <main className="safe-top mx-auto max-w-6xl px-5 pb-16 lg:px-10">
      <ItemForm item={item} imageUrl={imageUrl} mode={mode} />
    </main>
  );
}
