"use server";

import { revalidatePath } from "next/cache";

import { requireProfile } from "@/lib/auth";
import { LEAD_STATUSES } from "@/lib/constants";
import { createClient } from "@/lib/supabase/server";
import type { LeadStatus } from "@/lib/types";

export type StatusState = { error: string; success: string };

export async function updateLeadStatus(
  _previous: StatusState,
  formData: FormData,
): Promise<StatusState> {
  const { profile } = await requireProfile();
  const leadId = String(formData.get("lead_id") ?? "");
  const status = String(formData.get("status") ?? "") as LeadStatus;
  const note = String(formData.get("note") ?? "").trim().slice(0, 300);

  if (!LEAD_STATUSES.includes(status)) {
    return { error: "Status tidak valid.", success: "" };
  }

  const supabase = await createClient();
  const { data: lead } = await supabase
    .from("leads")
    .select("id, status, sales_id")
    .eq("id", leadId)
    .maybeSingle();

  if (!lead) {
    return { error: "Prospek tidak ditemukan.", success: "" };
  }

  const owner = lead as { id: string; status: LeadStatus; sales_id: string };

  if (profile.role === "sales" && owner.sales_id !== profile.id) {
    return { error: "Anda tidak memiliki akses ke prospek ini.", success: "" };
  }

  if (owner.status === status && !note) {
    return { error: "", success: "Tidak ada perubahan." };
  }

  const { error } = await supabase
    .from("leads")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", leadId);

  if (error) {
    return { error: "Gagal memperbarui status.", success: "" };
  }

  const { error: eventError } = await supabase.from("lead_events").insert({
    lead_id: leadId,
    actor_id: profile.id,
    from_status: owner.status,
    to_status: status,
    note: note || null,
  });

  if (eventError) {
    return { error: "Status diperbarui, tetapi catatan gagal disimpan.", success: "" };
  }

  revalidatePath(`/dashboard/leads/${leadId}`);
  revalidatePath("/dashboard");

  return { error: "", success: "Status dan catatan berhasil disimpan." };
}
