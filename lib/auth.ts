import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/lib/types";

export async function getCurrentProfile() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (!data) return null;

  return {
    user,
    profile: data as Profile,
  };
}

export async function requireProfile() {
  const session = await getCurrentProfile();
  if (!session) redirect("/login");
  return session;
}

export async function requireLeader() {
  const session = await requireProfile();
  if (session.profile.role !== "leader") redirect("/dashboard");
  return session;
}
