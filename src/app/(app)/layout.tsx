import Link from "next/link";
import { Suspense } from "react";
import { signOut } from "@/app/login/actions";
import { requireProfile } from "@/lib/auth";
import { ROLE_LABEL } from "@/lib/types";

const LINKS = [
  { href: "/", label: "Inicio" },
  { href: "/panes", label: "Panes" },
  { href: "/proveedores", label: "Proveedores" },
];

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex flex-1 flex-col">
      <header className="bg-cafe text-crema">
        <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center gap-x-6 gap-y-2 px-5 py-3">
          <Link href="/" className="font-display text-xl font-bold">
            BreadManager
          </Link>
          <nav className="flex flex-wrap gap-4 text-sm font-semibold">
            {LINKS.map((l) => (
              <Link key={l.href} href={l.href} className="hover:text-miel">
                {l.label}
              </Link>
            ))}
            <Suspense fallback={null}>
              <OwnerLink />
            </Suspense>
          </nav>
          <div className="ml-auto flex items-center gap-3 text-sm">
            <Suspense fallback={null}>
              <UserBadge />
            </Suspense>
            <form action={signOut}>
              <button className="rounded-lg border border-crema/30 px-3 py-1 hover:bg-crema/10">Salir</button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-5 py-8">{children}</main>
    </div>
  );
}

async function OwnerLink() {
  const { profile } = await requireProfile();
  if (profile.role !== "owner") return null;
  return (
    <Link href="/equipo" className="hover:text-miel">
      Equipo
    </Link>
  );
}

async function UserBadge() {
  const { profile } = await requireProfile();
  return (
    <span>
      {profile.full_name || "Sin nombre"} · <span className="text-miel">{ROLE_LABEL[profile.role]}</span>
    </span>
  );
}
