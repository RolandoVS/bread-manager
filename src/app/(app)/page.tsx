import Link from "next/link";
import { Suspense } from "react";
import { requireProfile } from "@/lib/auth";
import { Card, Loading, Notice, PageTitle } from "@/components/ui";

export default function HomePage({ searchParams }: PageProps<"/">) {
  return (
    <>
      <PageTitle>Inicio</PageTitle>
      <Suspense fallback={<Loading />}>
        <Home searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Home({ searchParams }: { searchParams: PageProps<"/">["searchParams"] }) {
  const sp = await searchParams;
  const { profile, supabase } = await requireProfile();
  const [{ count: breads }, { count: providers }, { data: branch }] = await Promise.all([
    supabase.from("breads").select("id", { count: "exact", head: true }).eq("active", true),
    supabase.from("providers").select("id", { count: "exact", head: true }).eq("active", true),
    supabase.from("branches").select("name, count_times").limit(1).maybeSingle(),
  ]);
  const canEdit = profile.role !== "staff";

  return (
    <>
      <Notice error={typeof sp.error === "string" ? sp.error : undefined} />
      <p className="mb-6 text-texto">
        Hola{profile.full_name ? `, ${profile.full_name}` : ""}. {branch?.name ?? "Sin sucursal"} · conteos a las{" "}
        {(branch?.count_times ?? []).map((t: string) => t.slice(0, 5)).join(" y ")}.
      </p>
      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <p className="font-display text-4xl font-bold text-canela">{breads ?? 0}</p>
          <h2 className="mt-1 font-semibold">Panes activos</h2>
          <Link href="/panes" className="mt-3 inline-block text-sm text-canela underline">
            {canEdit ? "Ver y editar" : "Ver"} panes
          </Link>
        </Card>
        <Card>
          <p className="font-display text-4xl font-bold text-canela">{providers ?? 0}</p>
          <h2 className="mt-1 font-semibold">Proveedores</h2>
          <Link href="/proveedores" className="mt-3 inline-block text-sm text-canela underline">
            {canEdit ? "Ver y editar" : "Ver"} proveedores
          </Link>
        </Card>
      </div>
      <p className="mt-8 text-sm text-texto">
        Próximamente: conteo de 12:00 y 19:30, recordatorios y pedidos del día.
      </p>
    </>
  );
}
