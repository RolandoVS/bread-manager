import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/lib/types";

export async function requireProfile(): Promise<{ profile: Profile; supabase: Awaited<ReturnType<typeof createClient>> }> {
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const userId = claims?.claims?.sub;
  if (!userId) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, full_name, phone, role, branch_id")
    .eq("id", userId)
    .single<Profile>();
  if (!profile) redirect("/login?error=" + encodeURIComponent("Tu usuario no tiene perfil."));
  return { profile, supabase };
}

export async function requireManager() {
  const ctx = await requireProfile();
  if (ctx.profile.role === "staff") redirect("/?error=" + encodeURIComponent("Solo gerentes o el dueño."));
  return ctx;
}

export async function requireOwner() {
  const ctx = await requireProfile();
  if (ctx.profile.role !== "owner") redirect("/?error=" + encodeURIComponent("Solo el dueño."));
  return ctx;
}
