"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireOwner } from "@/lib/auth";
import type { UserRole } from "@/lib/types";

export async function updateMember(formData: FormData) {
  const { profile, supabase } = await requireOwner();
  const id = String(formData.get("id"));
  const role = String(formData.get("role")) as UserRole;
  if (!["staff", "manager", "owner"].includes(role)) redirect("/equipo?error=" + encodeURIComponent("Rol no válido."));
  if (id === profile.id && role !== "owner") {
    redirect("/equipo?error=" + encodeURIComponent("No puedes quitarte el rol de dueño."));
  }
  const { error } = await supabase
    .from("profiles")
    .update({
      role,
      full_name: String(formData.get("full_name") ?? "").trim(),
      phone: String(formData.get("phone") ?? "").replace(/[^\d+]/g, "") || null,
    })
    .eq("id", id);
  if (error) redirect("/equipo?error=" + encodeURIComponent(error.message));
  revalidatePath("/equipo");
  redirect("/equipo?ok=" + encodeURIComponent("Guardado."));
}
