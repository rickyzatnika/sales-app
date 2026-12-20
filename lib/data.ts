import type { SupabaseClient } from "@supabase/supabase-js";

import type {
  LeadEvent,
  LeadWithRelations,
  Product,
  Profile,
} from "@/lib/types";

type Client = SupabaseClient;

const leadSelect =
  "*, sales:profiles!leads_sales_id_fkey(id, full_name, slug, whatsapp), package:products!leads_package_id_fkey(id, name, speed_mbps, price, category, billing_type)";

export async function getLeads(client: Client, salesId?: string) {
  let query = client
    .from("leads")
    .select(leadSelect)
    .order("created_at", { ascending: false });

  if (salesId) query = query.eq("sales_id", salesId);

  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []) as unknown as LeadWithRelations[];
}

export async function getLead(client: Client, id: string) {
  const { data, error } = await client
    .from("leads")
    .select(leadSelect)
    .eq("id", id)
    .single();

  if (error) return null;
  return data as unknown as LeadWithRelations;
}

export async function getLeadEvents(client: Client, leadId: string) {
  const { data, error } = await client
    .from("lead_events")
    .select("*, actor:profiles!lead_events_actor_id_fkey(id, full_name)")
    .eq("lead_id", leadId)
    .order("created_at", { ascending: false });

  if (error) return [];
  return data as unknown as LeadEvent[];
}

export async function getProducts(client: Client, activeOnly = false) {
  let query = client
    .from("products")
    .select("*")
    .order("speed_mbps")
    .order("price");

  if (activeOnly) query = query.eq("is_active", true);

  const { data, error } = await query;
  if (error) throw error;

  const categoryOrder: Record<string, number> = { FWA: 0, FTTH: 1, COMBO: 2 };
  return ((data ?? []) as unknown as Product[]).sort(
    (a, b) =>
      (categoryOrder[a.category] ?? 9) - (categoryOrder[b.category] ?? 9) ||
      a.speed_mbps - b.speed_mbps ||
      a.price - b.price,
  );
}

export async function getSales(client: Client) {
  const { data, error } = await client
    .from("profiles")
    .select("*")
    .eq("role", "sales")
    .order("slug");

  if (error) throw error;
  return (data ?? []) as unknown as Profile[];
}

export function getPublicSales(client: Client, slug: string) {
  return client
    .rpc("get_public_sales", { p_slug: slug })
    .single();
}
