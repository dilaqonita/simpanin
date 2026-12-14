"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { CATEGORIES, type CategoryKey, type Status } from "@/lib/categories";
import { cleanDate } from "@/lib/dates";
import { generateToken, hashToken } from "@/lib/token";

async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/");
  return { supabase, user };
}

const text = (fd: FormData, key: string) => {
  const v = fd.get(key);
  return typeof v === "string" && v.trim() ? v.trim() : null;
};

/** Simpan hasil cek/edit. Sekalian menandai "sudah dicek". */
export async function saveItem(id: string, formData: FormData) {
  const { supabase } = await requireUser();

  const rawCat = text(formData, "category") as CategoryKey | null;
  const category: CategoryKey = rawCat && rawCat in CATEGORIES ? rawCat : "lainnya";

  const details: Record<string, string> = {};
  for (const field of CATEGORIES[category].fields) {
    const v = text(formData, `d_${field.key}`);
    if (v) details[field.key] = v;
  }

  let link = text(formData, "link");
  if (link && !/^https?:\/\//i.test(link)) link = `https://${link}`;

  const { error } = await supabase
    .from("opportunities")
    .update({
      category,
      title: text(formData, "title") ?? "Tanpa judul",
      organizer: text(formData, "organizer"),
      start_date: cleanDate(text(formData, "start_date")),
      deadline: cleanDate(text(formData, "deadline")),
      link,
      notes: text(formData, "notes"),
      details,
      reviewed: true,
    })
    .eq("id", id);

  if (error) throw new Error("Gagal menyimpan. Coba lagi ya.");

  revalidatePath("/");
  redirect(`/folder/${category}`);
}

export async function setStatus(id: string, status: Status) {
  const { supabase } = await requireUser();
  await supabase.from("opportunities").update({ status }).eq("id", id);
  revalidatePath("/");
  revalidatePath(`/item/${id}`);
}

export async function deleteItem(id: string) {
  const { supabase } = await requireUser();
  const { data } = await supabase
    .from("opportunities")
    .select("image_path")
    .eq("id", id)
    .maybeSingle();

  await supabase.from("opportunities").delete().eq("id", id);
  if (data?.image_path) {
    await supabase.storage.from("screenshots").remove([data.image_path]);
  }
  revalidatePath("/");
  redirect("/");
}

/** Tambah manual tanpa screenshot. */
export async function createManual() {
  const { supabase, user } = await requireUser();
  const { data, error } = await supabase
    .from("opportunities")
    .insert({ user_id: user.id, title: "", category: "lomba", reviewed: false })
    .select("id")
    .single();
  if (error || !data) throw new Error("Gagal membuat catatan baru.");
  redirect(`/item/${data.id}?baru=manual`);
}

/** Buat (atau ganti) token pribadi untuk Shortcut iPhone. Token hanya ditampilkan sekali. */
export async function createToken(): Promise<string> {
  const { supabase, user } = await requireUser();
  const token = generateToken();
  const { error } = await supabase
    .from("api_tokens")
    .upsert({ user_id: user.id, token_hash: hashToken(token), created_at: new Date().toISOString() });
  if (error) throw new Error("Gagal membuat token.");
  revalidatePath("/pengaturan");
  return token;
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
