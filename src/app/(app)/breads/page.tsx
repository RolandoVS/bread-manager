import { Suspense } from "react";
import { requireProfile } from "@/lib/auth";
import { CATEGORY_LABEL, UNIT_LABEL, type Bread, type BreadCategory } from "@/lib/types";
import { Card, Field, Loading, Notice, PageTitle, buttonClass, inputClass, secondaryButtonClass } from "@/components/ui";
import { createBread, toggleBread, updateBread } from "./actions";

export default function PanesPage({ searchParams }: PageProps<"/breads">) {
  return (
    <>
      <PageTitle>Panes</PageTitle>
      <Suspense fallback={<Loading />}>
        <Panes searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Panes({ searchParams }: { searchParams: PageProps<"/breads">["searchParams"] }) {
  const sp = await searchParams;
  const { profile, supabase } = await requireProfile();
  const canEdit = profile.role !== "staff";
  const editId = typeof sp.edit === "string" ? sp.edit : undefined;
  const { data } = await supabase
    .from("breads")
    .select("*")
    .order("active", { ascending: false })
    .order("category")
    .order("sort_order")
    .order("name");
  const breads = (data ?? []) as Bread[];

  return (
    <>
      <Notice error={typeof sp.error === "string" ? sp.error : undefined} ok={typeof sp.ok === "string" ? sp.ok : undefined} />
      {canEdit && (
        <Card className="mb-6">
          <h2 className="mb-4 font-semibold">Agregar pan</h2>
          <BreadForm action={createBread} submitLabel="Agregar" />
        </Card>
      )}
      {breads.length === 0 ? (
        <p className="text-texto">Todavía no hay panes. {canEdit ? "Agrega el primero arriba." : ""}</p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-borde bg-white/70">
          <table className="w-full text-left text-sm">
            <thead className="bg-cafe text-crema">
              <tr>
                <th className="px-4 py-3">Pan</th>
                <th className="px-4 py-3">Categoría</th>
                <th className="px-4 py-3">Unidad</th>
                <th className="px-4 py-3">Nivel ideal</th>
                <th className="px-4 py-3">Estado</th>
                {canEdit && <th className="px-4 py-3" />}
              </tr>
            </thead>
            <tbody>
              {breads.map((b) =>
                editId === b.id && canEdit ? (
                  <tr key={b.id} className="border-t border-borde bg-arena/60">
                    <td colSpan={6} className="px-4 py-4">
                      <BreadForm action={updateBread} bread={b} submitLabel="Guardar" cancel />
                    </td>
                  </tr>
                ) : (
                  <tr key={b.id} className={`border-t border-borde ${b.active ? "" : "text-texto/60"}`}>
                    <td className="px-4 py-3 font-semibold">{b.name}</td>
                    <td className="px-4 py-3">{CATEGORY_LABEL[b.category]}</td>
                    <td className="px-4 py-3">
                      {UNIT_LABEL[b.unit]}
                      {b.unit === "tray" && b.pieces_per_tray ? ` de ${b.pieces_per_tray}` : ""}
                    </td>
                    <td className="px-4 py-3">{b.par_level ?? "—"}</td>
                    <td className="px-4 py-3">{b.active ? "Activo" : "Inactivo"}</td>
                    {canEdit && (
                      <td className="flex justify-end gap-2 px-4 py-2">
                        <a href={`/breads?edit=${b.id}`} className={secondaryButtonClass}>
                          Editar
                        </a>
                        <form action={toggleBread}>
                          <input type="hidden" name="id" value={b.id} />
                          <input type="hidden" name="active" value={String(b.active)} />
                          <button className={secondaryButtonClass}>{b.active ? "Desactivar" : "Activar"}</button>
                        </form>
                      </td>
                    )}
                  </tr>
                ),
              )}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

function BreadForm({
  action,
  bread,
  submitLabel,
  cancel,
}: {
  action: (fd: FormData) => Promise<void>;
  bread?: Bread;
  submitLabel: string;
  cancel?: boolean;
}) {
  return (
    <form action={action} className="grid gap-4 sm:grid-cols-5 sm:items-end">
      {bread && <input type="hidden" name="id" value={bread.id} />}
      <Field label="Nombre">
        <input name="name" required defaultValue={bread?.name} className={inputClass} />
      </Field>
      <Field label="Categoría">
        <select name="category" defaultValue={bread?.category ?? "hot_bread"} className={inputClass}>
          {(Object.keys(CATEGORY_LABEL) as BreadCategory[]).map((c) => (
            <option key={c} value={c}>
              {CATEGORY_LABEL[c]}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Unidad">
        <select name="unit" defaultValue={bread?.unit ?? "piece"} className={inputClass}>
          <option value="piece">Pieza</option>
          <option value="tray">Charola</option>
        </select>
      </Field>
      <Field label="Piezas por charola" hint="Solo si es por charola">
        <input name="pieces_per_tray" type="number" min={1} defaultValue={bread?.pieces_per_tray ?? ""} className={inputClass} />
      </Field>
      <Field label="Nivel ideal" hint="Existencia objetivo">
        <input name="par_level" type="number" min={0} defaultValue={bread?.par_level ?? ""} className={inputClass} />
      </Field>
      <div className="flex gap-2 sm:col-span-5">
        <button className={buttonClass}>{submitLabel}</button>
        {cancel && (
          <a href="/breads" className={secondaryButtonClass}>
            Cancelar
          </a>
        )}
      </div>
    </form>
  );
}
