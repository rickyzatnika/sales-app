import { NextResponse } from "next/server";

import { productLabel, whatsappLink } from "@/lib/constants";
import { createAdminClient } from "@/lib/supabase/admin";
import { leadSchema } from "@/lib/validation";

export async function POST(request: Request) {
  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Data formulir tidak valid." }, { status: 400 });
  }

  const parsed = leadSchema.safeParse(Object.fromEntries(formData.entries()));

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Periksa kembali formulir." },
      { status: 400 },
    );
  }

  const input = parsed.data;
  const admin = createAdminClient();

  const { data: sales } = await admin
    .from("profiles")
    .select("id, full_name, whatsapp, slug")
    .eq("role", "sales")
    .eq("active", true)
    .eq("slug", input.slug)
    .maybeSingle();

  if (!sales?.whatsapp) {
    return NextResponse.json({ error: "Sales tidak ditemukan." }, { status: 404 });
  }

  const { data: productData } = await admin
    .from("products")
    .select("name, speed_mbps")
    .eq("id", input.package_id)
    .eq("is_active", true)
    .maybeSingle();

  if (!productData) {
    return NextResponse.json({ error: "Paket tidak tersedia." }, { status: 400 });
  }

  const phone = input.phone.replace(/\s/g, "");
  const phoneSecondary = input.phone_secondary
    ? input.phone_secondary.replace(/\s/g, "")
    : null;
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

  const { data: duplicate } = await admin
    .from("leads")
    .select("id")
    .eq("sales_id", sales.id)
    .eq("phone", phone)
    .gte("created_at", since)
    .limit(1);

  if (!duplicate?.length) {
    const { error } = await admin.from("leads").insert({
      sales_id: sales.id,
      name: input.name,
      nik: input.nik,
      birth_date: input.birth_date,
      email: input.email,
      phone,
      phone_secondary: phoneSecondary,
      address: input.address,
      package_id: input.package_id,
      consent: true,
      status: "baru",
    });

    if (error) {
      console.error("Gagal menyimpan lead:", error);
      return NextResponse.json(
        { error: "Gagal menyimpan data. Silakan coba lagi." },
        { status: 500 },
      );
    }
  }

  const message = `Halo Kak ${sales.full_name}, saya ${input.name} tertarik dengan ${productLabel(productData)} XL HOME. Saya sudah mengisi formulir minat berlangganan melalui QR Anda. Bisa dibantu?`;

  return NextResponse.json({
    ok: true,
    whatsappLink: whatsappLink(sales.whatsapp, message),
  });
}
