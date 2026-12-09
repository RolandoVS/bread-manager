import Link from "next/link";
import { Suspense } from "react";
import { requireProfile } from "@/lib/auth";
import { PAYMENT_LABEL, describeOrderRule, type Provider } from "@/lib/types";
import { Loading, PageTitle, buttonClass } from "@/components/ui";

export default function ProveedoresPage() {
  return (
    <Suspense
      fallback={
        <>
          <PageTitle>Proveedores</PageTitle>
          <Loading />
        </>
      }
    >
      <Proveedores />
    </Suspense>
  );
}

async function Proveedores() {
  const { profile, supabase } = await requireProfile();
  const canEdit = profile.role !== "staff";
  const { data } = await supabase.from("providers").select("*").order("active", { ascending: false }).order("name");
  const providers = (data ?? []) as Provider[];

  return (
    <>
      <PageTitle
        action={
          canEdit && (
            <Link href="/proveedores/nuevo" className={buttonClass}>
              Agregar proveedor
            </Link>
          )
        }
      >
        Proveedores
      </PageTitle>
      <div className="overflow-x-auto rounded-2xl border border-borde bg-white/70">
        <table className="w-full text-left text-sm">
          <thead className="bg-cafe text-crema">
            <tr>
              <th className="px-4 py-3">Proveedor</th>
              <th className="px-4 py-3">Regla de pedido</th>
              <th className="px-4 py-3">Pago</th>
              <th className="px-4 py-3">WhatsApp</th>
            </tr>
          </thead>
          <tbody>
            {providers.map((p) => (
              <tr key={p.id} className={`border-t border-borde ${p.active ? "" : "text-texto/60"}`}>
                <td className="px-4 py-3 font-semibold">
                  <Link href={`/proveedores/${p.id}`} className="underline decoration-borde hover:text-canela">
                    {p.name}
                  </Link>
                  {!p.active && " (inactivo)"}
                </td>
                <td className="px-4 py-3">{describeOrderRule(p)}</td>
                <td className="px-4 py-3">{PAYMENT_LABEL[p.payment_terms]}</td>
                <td className="px-4 py-3">{p.whatsapp ?? <span className="text-texto">Falta</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
