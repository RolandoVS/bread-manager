import { Suspense } from "react";
import { requireOwner } from "@/lib/auth";
import { ROLE_LABEL, type Profile, type UserRole } from "@/lib/types";
import { Loading, Notice, PageTitle, inputClass, secondaryButtonClass } from "@/components/ui";
import { updateMember } from "./actions";

export default function EquipoPage({ searchParams }: PageProps<"/equipo">) {
  return (
    <>
      <PageTitle>Equipo</PageTitle>
      <Suspense fallback={<Loading />}>
        <Equipo searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Equipo({ searchParams }: { searchParams: PageProps<"/equipo">["searchParams"] }) {
  const sp = await searchParams;
  const { supabase } = await requireOwner();
  const { data } = await supabase.from("profiles").select("id, full_name, phone, role, branch_id").order("created_at");
  const members = (data ?? []) as Profile[];

  return (
    <>
      <Notice error={typeof sp.error === "string" ? sp.error : undefined} ok={typeof sp.ok === "string" ? sp.ok : undefined} />
      <p className="mb-4 text-sm text-texto">
        Cada persona crea su cuenta en la pantalla de entrada. Aquí le asignas su rol y su teléfono para los recordatorios.
      </p>
      <div className="flex flex-col gap-3">
        {members.map((m) => (
          <form
            key={m.id}
            action={updateMember}
            className="grid gap-3 rounded-2xl border border-borde bg-white/70 p-4 sm:grid-cols-[2fr_2fr_1fr_auto] sm:items-center"
          >
            <input type="hidden" name="id" value={m.id} />
            <input name="full_name" defaultValue={m.full_name} placeholder="Nombre" aria-label="Nombre" className={inputClass} />
            <input name="phone" defaultValue={m.phone ?? ""} placeholder="Teléfono" aria-label="Teléfono" inputMode="tel" className={inputClass} />
            <select name="role" defaultValue={m.role} aria-label="Rol" className={inputClass}>
              {(Object.keys(ROLE_LABEL) as UserRole[]).map((r) => (
                <option key={r} value={r}>
                  {ROLE_LABEL[r]}
                </option>
              ))}
            </select>
            <button className={secondaryButtonClass}>Guardar</button>
          </form>
        ))}
      </div>
    </>
  );
}
