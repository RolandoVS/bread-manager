"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

function back(msg: string, mode = "entrar"): never {
  redirect(`/login?modo=${mode}&error=${encodeURIComponent(msg)}`);
}

export async function signIn(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) back("Escribe tu correo y contraseña.");

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) back("Correo o contraseña incorrectos.");
  redirect("/");
}

export async function signUp(formData: FormData) {
  const fullName = String(formData.get("full_name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!fullName || !email || password.length < 8) {
    back("Escribe tu nombre, correo y una contraseña de al menos 8 caracteres.", "registro");
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name: fullName } },
  });
  if (error) back(error.message, "registro");
  if (!data.session) {
    redirect("/login?ok=" + encodeURIComponent("Revisa tu correo para confirmar la cuenta y luego entra."));
  }
  redirect("/");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
