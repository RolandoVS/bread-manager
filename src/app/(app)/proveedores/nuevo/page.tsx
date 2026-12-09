import { Suspense } from "react";
import { requireManager } from "@/lib/auth";
import { Card, Notice, PageTitle } from "@/components/ui";
import { ProviderForm } from "@/components/provider-form";
import { createProvider } from "../actions";

export default function NuevoProveedorPage({ searchParams }: PageProps<"/proveedores/nuevo">) {
  return (
    <>
      <PageTitle>Nuevo proveedor</PageTitle>
      <Suspense fallback={null}>
        <Nuevo searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Nuevo({ searchParams }: { searchParams: PageProps<"/proveedores/nuevo">["searchParams"] }) {
  const sp = await searchParams;
  await requireManager();
  return (
    <Card>
      <Notice error={typeof sp.error === "string" ? sp.error : undefined} />
      <ProviderForm action={createProvider} submitLabel="Crear proveedor" />
    </Card>
  );
}
