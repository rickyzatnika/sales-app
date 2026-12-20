"use server";

import { revalidatePath } from "next/cache";

import { requireLeader } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import {
  productSchema,
  productUpdateSchema,
  salesSchema,
  salesUpdateSchema,
} from "@/lib/validation";

export type AdminState = { error: string; success: string };

const empty: AdminState = { error: "", success: "" };

export async function createSales(
  _previous: AdminState,
  formData: FormData,
): Promise<AdminState> {
  await requireLeader();

  const parsed = salesSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) {
    return { ...empty, error: parsed.error.issues[0]?.message ?? "Data tidak valid." };
  }

  const input = parsed.data;
  const admin = createAdminClient();

  const { data: existing } = await admin
    .from("profiles")
    .select("id")
    .eq("slug", input.slug)
    .maybeSingle();

  if (existing) {
    return { ...empty, error: "Slug sudah dipakai sales lain." };
  }

  const { data: created, error: userError } = await admin.auth.admin.createUser({
    email: input.email,
    password: input.password,
    email_confirm: true,
    user_metadata: { full_name: input.full_name },
  });

  if (userError || !created.user) {
    return { ...empty, error: "Gagal membuat akun. Periksa email dan password." };
  }

  const { error: profileError } = await admin.from("profiles").insert({
    id: created.user.id,
    full_name: input.full_name,
    role: "sales",
    slug: input.slug,
    whatsapp: input.whatsapp,
    active: true,
  });

  if (profileError) {
    await admin.auth.admin.deleteUser(created.user.id);
    return { ...empty, error: "Gagal menyimpan profil sales." };
  }

  revalidatePath("/dashboard/admin/sales");
  revalidatePath("/dashboard/admin/qr");
  revalidatePath("/dashboard");
  return { ...empty, success: `Akun ${input.full_name} berhasil dibuat.` };
}

export async function updateSales(
  _previous: AdminState,
  formData: FormData,
): Promise<AdminState> {
  await requireLeader();

  const parsed = salesUpdateSchema.safeParse(
    Object.fromEntries(formData.entries()),
  );
  if (!parsed.success) {
    return { ...empty, error: parsed.error.issues[0]?.message ?? "Data tidak valid." };
  }

  const input = parsed.data;
  const supabase = await createClient();

  const { data: existing } = await supabase
    .from("profiles")
    .select("id")
    .eq("slug", input.slug)
    .neq("id", input.id)
    .maybeSingle();

  if (existing) {
    return { ...empty, error: "Slug sudah dipakai sales lain." };
  }

  const { error } = await supabase
    .from("profiles")
    .update({
      full_name: input.full_name,
      slug: input.slug,
      whatsapp: input.whatsapp,
      active: input.active === "true",
    })
    .eq("id", input.id)
    .eq("role", "sales");

  if (error) {
    return { ...empty, error: "Gagal memperbarui data sales." };
  }

  revalidatePath("/dashboard/admin/sales");
  revalidatePath("/dashboard/admin/qr");
  revalidatePath("/dashboard");
  return { ...empty, success: "Data sales berhasil diperbarui." };
}

export async function createProduct(
  _previous: AdminState,
  formData: FormData,
): Promise<AdminState> {
  await requireLeader();

  const parsed = productSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) {
    return { ...empty, error: parsed.error.issues[0]?.message ?? "Data tidak valid." };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("products").insert({
    ...parsed.data,
    is_active: true,
  });

  if (error) {
    return { ...empty, error: "Gagal menambah produk." };
  }

  revalidatePath("/dashboard/admin/packages");
  revalidatePath("/s/[slug]");
  return { ...empty, success: "Produk berhasil ditambahkan." };
}

export async function updateProduct(
  _previous: AdminState,
  formData: FormData,
): Promise<AdminState> {
  await requireLeader();

  const parsed = productUpdateSchema.safeParse(
    Object.fromEntries(formData.entries()),
  );
  if (!parsed.success) {
    return { ...empty, error: parsed.error.issues[0]?.message ?? "Data tidak valid." };
  }

  const { id, ...input } = parsed.data;
  const supabase = await createClient();
  const { error } = await supabase.from("products").update(input).eq("id", id);

  if (error) {
    return { ...empty, error: "Gagal memperbarui produk." };
  }

  revalidatePath("/dashboard/admin/packages");
  revalidatePath("/s/[slug]");
  return { ...empty, success: "Produk berhasil diperbarui." };
}
