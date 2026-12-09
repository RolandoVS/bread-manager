"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireManager } from "@/lib/auth";
import type { OrderMode, PaymentTerms } from "@/lib/types";

function fail(path: string, msg: string): never {
  redirect(`${path}?error=${encodeURIComponent(msg)}`);
}

function parseProvider(formData: FormData, path: string) {
  const name = String(formData.get("name") ?? "").trim();
  const order_mode = String(formData.get("order_mode")) as OrderMode;
  const payment_terms = String(formData.get("payment_terms")) as PaymentTerms;
  const lead = Number(formData.get("lead_time_hours"));
  const minRaw = String(formData.get("min_order") ?? "").trim();
  const min_order = minRaw ? Number(minRaw) : null;
  const cutoff = String(formData.get("cutoff_time") ?? "").trim();
  const delivery_days = formData
    .getAll("delivery_days")
    .map(Number)
    .filter((d) => Number.isInteger(d) && d >= 0 && d <= 6);

  if (!name) fail(path, "El proveedor necesita un nombre.");
  if (!["programado", "cuando_sea"].includes(order_mode)) fail(path, "Elige cómo se pide.");
  if (!["semanal", "contra_entrega"].includes(payment_terms)) fail(path, "Elige la forma de pago.");
  if (!Number.isInteger(lead) || lead < 0) fail(path, "Las horas deben ser un número entero.");
  if (min_order !== null && (!Number.isInteger(min_order) || min_order < 0)) fail(path, "Pedido mínimo no válido.");
  if (order_mode === "programado" && delivery_days.length === 0) {
    fail(path, "Marca al menos un día de entrega.");
  }

  return {
    name,
    contact_name: String(formData.get("contact_name") ?? "").trim() || null,
    whatsapp: String(formData.get("whatsapp") ?? "").replace(/[^\d+]/g, "") || null,
    order_mode,
    lead_time_hours: lead,
    delivery_days: order_mode === "programado" ? delivery_days : [],
    cutoff_time: cutoff || null,
    payment_terms,
    min_order,
    notes: String(formData.get("notes") ?? "").trim() || null,
  };
}

export async function createProvider(formData: FormData) {
  const path = "/proveedores/nuevo";
  const { supabase } = await requireManager();
  const { data, error } = await supabase
    .from("providers")
    .insert(parseProvider(formData, path))
    .select("id")
    .single();
  if (error) fail(path, error.code === "23505" ? "Ya existe un proveedor con ese nombre." : error.message);
  revalidatePath("/proveedores");
  redirect(`/proveedores/${data.id}?ok=${encodeURIComponent("Proveedor creado.")}`);
}

export async function updateProvider(formData: FormData) {
  const id = String(formData.get("id"));
  const path = `/proveedores/${id}`;
  const { supabase } = await requireManager();
  const { error } = await supabase.from("providers").update(parseProvider(formData, path)).eq("id", id);
  if (error) fail(path, error.code === "23505" ? "Ya existe un proveedor con ese nombre." : error.message);
  revalidatePath("/proveedores");
  redirect(`${path}?ok=${encodeURIComponent("Cambios guardados.")}`);
}

export async function toggleProvider(formData: FormData) {
  const id = String(formData.get("id"));
  const active = formData.get("active") === "true";
  const { supabase } = await requireManager();
  const { error } = await supabase.from("providers").update({ active: !active }).eq("id", id);
  if (error) fail(`/proveedores/${id}`, error.message);
  revalidatePath("/proveedores");
  redirect(`/proveedores/${id}`);
}

// Guarda un precio nuevo con vigencia desde hoy (se conserva el historial).
export async function setPrice(formData: FormData) {
  const providerId = String(formData.get("provider_id"));
  const path = `/proveedores/${providerId}`;
  const breadId = String(formData.get("bread_id"));
  const price = Number(String(formData.get("price_mxn") ?? "").replace(",", "."));
  if (!breadId) fail(path, "Elige un pan.");
  if (!Number.isFinite(price) || price < 0) fail(path, "Precio no válido.");

  const { supabase } = await requireManager();
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "America/Merida" });
  const { error } = await supabase
    .from("provider_prices")
    .upsert(
      { provider_id: providerId, bread_id: breadId, price_mxn: price, valid_from: today },
      { onConflict: "provider_id,bread_id,valid_from" },
    );
  if (error) fail(path, error.message);
  revalidatePath(path);
  redirect(`${path}?ok=${encodeURIComponent("Precio guardado.")}`);
}

// Quita el pan de este proveedor (borra su historial de precios con él).
export async function removeBreadFromProvider(formData: FormData) {
  const providerId = String(formData.get("provider_id"));
  const breadId = String(formData.get("bread_id"));
  const path = `/proveedores/${providerId}`;
  const { supabase } = await requireManager();
  const { error } = await supabase
    .from("provider_prices")
    .delete()
    .eq("provider_id", providerId)
    .eq("bread_id", breadId);
  if (error) fail(path, error.message);
  revalidatePath(path);
  redirect(path);
}
