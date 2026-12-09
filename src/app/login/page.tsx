import Link from "next/link";
import { Suspense } from "react";
import { signIn, signUp } from "./actions";
import { Card, Field, Notice, buttonClass, inputClass } from "@/components/ui";

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-5 py-10">
      <h1 className="font-display text-4xl font-bold">BreadManager</h1>
      <p className="mb-6 mt-2 text-texto">Control de pan de la cafetería</p>
      <Suspense fallback={null}>
        <LoginForms searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function LoginForms({ searchParams }: { searchParams: PageProps<"/login">["searchParams"] }) {
  const sp = await searchParams;
  const mode = sp.modo === "registro" ? "registro" : "entrar";
  const error = typeof sp.error === "string" ? sp.error : undefined;
  const ok = typeof sp.ok === "string" ? sp.ok : undefined;

  return (
    <Card>
      <Notice error={error} ok={ok} />
      {mode === "entrar" ? (
        <form action={signIn} className="flex flex-col gap-4">
          <Field label="Correo">
            <input name="email" type="email" autoComplete="email" required className={inputClass} />
          </Field>
          <Field label="Contraseña">
            <input name="password" type="password" autoComplete="current-password" required className={inputClass} />
          </Field>
          <button className={buttonClass}>Entrar</button>
          <Link href="/login?modo=registro" className="text-center text-sm text-canela underline">
            Crear una cuenta
          </Link>
        </form>
      ) : (
        <form action={signUp} className="flex flex-col gap-4">
          <Field label="Nombre">
            <input name="full_name" required className={inputClass} />
          </Field>
          <Field label="Correo">
            <input name="email" type="email" autoComplete="email" required className={inputClass} />
          </Field>
          <Field label="Contraseña" hint="Al menos 8 caracteres">
            <input name="password" type="password" autoComplete="new-password" minLength={8} required className={inputClass} />
          </Field>
          <button className={buttonClass}>Crear cuenta</button>
          <p className="text-xs text-texto">
            La primera cuenta es la del dueño. Las siguientes entran como personal y el dueño les cambia el rol.
          </p>
          <Link href="/login" className="text-center text-sm text-canela underline">
            Ya tengo cuenta
          </Link>
        </form>
      )}
    </Card>
  );
}
