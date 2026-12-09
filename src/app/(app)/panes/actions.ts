"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireManager } from "@/lib/auth";
import type { BreadCategory, BreadUnit } from "@/lib/types";

const CATEGORIES: BreadCategory[] = ["pan_caliente", "pan_frio", "galletas", "baguettes", "otros"];
const UNITS: BreadUnit[] = ["pieza", "charola"];

function optionalInt(v: FormDataEntryValue | null): number | null {
  const s = String(v ?? "").trim();
  if (!s) return null;
  const n = Number(s);
  return Number.isInteger(n) && n >= 0 ? n : NaN;
}

function fail(msg: string): never {
  redirect("/panes?error=" + encodeURIComponent(msg));
}

function parseBread(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const category = String(formData.get("category")) as BreadCategory;
  const unit = String(formData.get("unit")) as BreadUnit;
  const pieces = optionalInt(formData.get("pieces_per_tray"));
  const par = optionalInt(formData.get("par_level"));
  if (!name) fail("El pan necesita un nombre.");
  if (!CATEGORIES.includes(category) || !UNITS.includes(unit)) fail("Categoría o unidad no válida.");
  if (Number.isNaN(pieces) || Number.isNaN(par)) fail("Usa números enteros en piezas y nivel ideal.");
  if (pieces === 0) fail("Una charola debe tener al menos 1 pieza.");
  return {
    name,
    category,
    unit,
    pieces_per_tray: unit === "charola" ? pieces : null,
    par_level: par,
  };
}

export async function createBread(formData: FormData) {
  const { supabase } = await requireManager();
  const { error } = await supabase.from("breads").insert(parseBread(formData));
  if (error) fail(error.code === "23505" ? "Ya existe un pan con ese nombre." : error.message);
  revalidatePath("/panes");
  redirect("/panes?ok=" + encodeURIComponent("Pan agregado."));
}

export async function updateBread(formData: FormData) {
  const { supabase } = await requireManager();
  const id = String(formData.get("id"));
  const { error } = await supabase.from("breads").update(parseBread(formData)).eq("id", id);
  if (error) fail(error.code === "23505" ? "Ya existe un pan con ese nombre." : error.message);
  revalidatePath("/panes");
  redirect("/panes?ok=" + encodeURIComponent("Cambios guardados."));
}

export async function toggleBread(formData: FormData) {
  const { supabase } = await requireManager();
  const id = String(formData.get("id"));
  const active = formData.get("active") === "true";
  const { error } = await supabase.from("breads").update({ active: !active }).eq("id", id);
  if (error) fail(error.message);
  revalidatePath("/panes");
  redirect("/panes");
}
