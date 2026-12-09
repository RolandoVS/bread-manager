import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { requireProfile } from "@/lib/auth";
import { PAYMENT_LABEL, UNIT_LABEL, describeOrderRule, type Bread, type Provider, type ProviderPrice } from "@/lib/types";
import { Card, Field, Loading, Notice, PageTitle, buttonClass, inputClass, secondaryButtonClass } from "@/components/ui";
import { ProviderForm } from "@/components/provider-form";
import { removeBreadFromProvider, setPrice, toggleProvider, updateProvider } from "../actions";

const mxn = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" });

export default function ProveedorPage({ params, searchParams }: PageProps<"/providers/[id]">) {
  return (
    <Suspense fallback={<Loading />}>
      <Proveedor params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function Proveedor({
  params,
  searchParams,
}: {
  params: PageProps<"/providers/[id]">["params"];
  searchParams: PageProps<"/providers/[id]">["searchParams"];
}) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const { profile, supabase } = await requireProfile();
  const canEdit = profile.role !== "staff";

  const [{ data: provider }, { data: priceRows }, { data: breadRows }] = await Promise.all([
    supabase.from("providers").select("*").eq("id", id).maybeSingle<Provider>(),
    supabase.from("provider_prices").select("*").eq("provider_id", id).order("valid_from", { ascending: false }),
    supabase.from("breads").select("id, name, unit, active").order("name"),
  ]);
  if (!provider) notFound();

  const breads = (breadRows ?? []) as Pick<Bread, "id" | "name" | "unit" | "active">[];
  const breadName = new Map(breads.map((b) => [b.id, b.name]));
  // Current price = the most recent one per bread.
  const current = new Map<string, ProviderPrice>();
  for (const p of (priceRows ?? []) as ProviderPrice[]) if (!current.has(p.bread_id)) current.set(p.bread_id, p);
  const priced = [...current.values()].sort((a, b) =>
    (breadName.get(a.bread_id) ?? "").localeCompare(breadName.get(b.bread_id) ?? ""),
  );

  return (
    <>
      <PageTitle action={<Link href="/providers" className={secondaryButtonClass}>Volver</Link>}>
        {provider.name}
      </PageTitle>
      <Notice error={typeof sp.error === "string" ? sp.error : undefined} ok={typeof sp.ok === "string" ? sp.ok : undefined} />
      <p className="mb-6 text-texto">
        {describeOrderRule(provider)} · pago {PAYMENT_LABEL[provider.payment_terms].toLowerCase()}
        {provider.active ? "" : " · inactivo"}
      </p>

      <Card className="mb-6">
        <h2 className="mb-4 font-semibold">Panes y precios</h2>
        {priced.length === 0 ? (
          <p className="mb-4 text-sm text-texto">Aún no hay panes asignados a este proveedor.</p>
        ) : (
          <table className="mb-4 w-full text-left text-sm">
            <thead>
              <tr className="border-b border-borde">
                <th className="py-2">Pan</th>
                <th className="py-2">Precio</th>
                <th className="py-2">Desde</th>
                {canEdit && <th />}
              </tr>
            </thead>
            <tbody>
              {priced.map((p) => (
                <tr key={p.bread_id} className="border-b border-borde/60">
                  <td className="py-2 font-semibold">{breadName.get(p.bread_id) ?? "—"}</td>
                  <td className="py-2">{mxn.format(Number(p.price_mxn))}</td>
                  <td className="py-2">{p.valid_from}</td>
                  {canEdit && (
                    <td className="py-2 text-right">
                      <form action={removeBreadFromProvider}>
                        <input type="hidden" name="provider_id" value={provider.id} />
                        <input type="hidden" name="bread_id" value={p.bread_id} />
                        <button className="text-sm text-canela underline">Quitar</button>
                      </form>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {canEdit &&
          (breads.length === 0 ? (
            <p className="text-sm text-texto">
              Primero agrega panes en <Link href="/breads" className="underline">Panes</Link>.
            </p>
          ) : (
            <form action={setPrice} className="grid gap-3 sm:grid-cols-[2fr_1fr_auto] sm:items-end">
              <input type="hidden" name="provider_id" value={provider.id} />
              <Field label="Pan">
                <select name="bread_id" required className={inputClass}>
                  <option value="">Elige un pan</option>
                  {breads
                    .filter((b) => b.active)
                    .map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name} ({UNIT_LABEL[b.unit].toLowerCase()})
                      </option>
                    ))}
                </select>
              </Field>
              <Field label="Precio (MXN)">
                <input name="price_mxn" inputMode="decimal" required className={inputClass} />
              </Field>
              <button className={buttonClass}>Guardar precio</button>
            </form>
          ))}
      </Card>

      {canEdit && (
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold">Datos y reglas</h2>
            <form action={toggleProvider}>
              <input type="hidden" name="id" value={provider.id} />
              <input type="hidden" name="active" value={String(provider.active)} />
              <button className={secondaryButtonClass}>{provider.active ? "Desactivar" : "Activar"}</button>
            </form>
          </div>
          <ProviderForm action={updateProvider} provider={provider} submitLabel="Guardar cambios" />
        </Card>
      )}
    </>
  );
}
