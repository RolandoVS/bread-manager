import type { ReactNode } from "react";

export function PageTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-6 flex items-center justify-between gap-4">
      <h1 className="font-display text-3xl font-bold">{children}</h1>
      {action}
    </div>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-2xl border border-borde bg-white/70 p-5 ${className}`}>{children}</div>;
}

export function Notice({ error, ok }: { error?: string; ok?: string }) {
  if (error) return <p className="mb-4 rounded-xl bg-red-100 px-4 py-3 text-red-900">{error}</p>;
  if (ok) return <p className="mb-4 rounded-xl bg-green-100 px-4 py-3 text-green-900">{ok}</p>;
  return null;
}

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="flex flex-col gap-1 text-sm font-semibold">
      {label}
      {children}
      {hint && <span className="text-xs font-normal text-texto">{hint}</span>}
    </label>
  );
}

export const inputClass =
  "rounded-xl border border-borde bg-white px-3 py-2 text-base font-normal text-cafe focus:outline-2 focus:outline-miel";

export const buttonClass =
  "rounded-xl bg-cafe px-4 py-2 font-semibold text-crema hover:bg-black disabled:opacity-50";

export const secondaryButtonClass =
  "rounded-xl border border-borde bg-white px-4 py-2 font-semibold text-cafe hover:bg-arena";

export function Loading() {
  return <p className="text-texto">Cargando…</p>;
}
