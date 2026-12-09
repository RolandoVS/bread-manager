import { DAY_LABEL, type Provider } from "@/lib/types";
import { Field, buttonClass, inputClass } from "@/components/ui";

export function ProviderForm({
  action,
  provider,
  submitLabel,
}: {
  action: (fd: FormData) => Promise<void>;
  provider?: Provider;
  submitLabel: string;
}) {
  const days = provider?.delivery_days ?? [0, 1, 2, 3, 4, 5, 6];
  return (
    <form action={action} className="grid gap-4 sm:grid-cols-2">
      {provider && <input type="hidden" name="id" value={provider.id} />}
      <Field label="Nombre">
        <input name="name" required defaultValue={provider?.name} className={inputClass} />
      </Field>
      <Field label="Contacto">
        <input name="contact_name" defaultValue={provider?.contact_name ?? ""} className={inputClass} />
      </Field>
      <Field label="WhatsApp" hint="Con lada, por ejemplo 529991234567">
        <input name="whatsapp" inputMode="tel" defaultValue={provider?.whatsapp ?? ""} className={inputClass} />
      </Field>
      <Field label="Forma de pago">
        <select name="payment_terms" defaultValue={provider?.payment_terms ?? "contra_entrega"} className={inputClass}>
          <option value="contra_entrega">Contra entrega</option>
          <option value="semanal">Semanal</option>
        </select>
      </Field>
      <Field
        label="Cómo se pide"
        hint="Programado: entrega en días fijos y el pedido debe llegar con anticipación. Cuando sea: se pide en cualquier momento."
      >
        <select name="order_mode" defaultValue={provider?.order_mode ?? "cuando_sea"} className={inputClass}>
          <option value="programado">Programado (días fijos)</option>
          <option value="cuando_sea">Cuando sea</option>
        </select>
      </Field>
      <Field
        label="Horas"
        hint="Programado: horas antes de la entrega para pedir. Cuando sea: horas que tarda la entrega."
      >
        <input name="lead_time_hours" type="number" min={0} required defaultValue={provider?.lead_time_hours ?? 24} className={inputClass} />
      </Field>
      <fieldset className="sm:col-span-2">
        <legend className="mb-2 text-sm font-semibold">Días de entrega (solo programado)</legend>
        <div className="flex flex-wrap gap-2">
          {DAY_LABEL.map((label, i) => (
            <label key={label} className="flex items-center gap-1 rounded-lg border border-borde bg-white px-3 py-1 text-sm">
              <input type="checkbox" name="delivery_days" value={i} defaultChecked={days.includes(i)} />
              {label}
            </label>
          ))}
        </div>
      </fieldset>
      <Field label="Hora límite (opcional)" hint="Si el proveedor pide el pedido antes de cierta hora">
        <input name="cutoff_time" type="time" defaultValue={provider?.cutoff_time?.slice(0, 5) ?? ""} className={inputClass} />
      </Field>
      <Field label="Pedido mínimo (opcional)" hint="En piezas">
        <input name="min_order" type="number" min={0} defaultValue={provider?.min_order ?? ""} className={inputClass} />
      </Field>
      <Field label="Notas">
        <textarea name="notes" rows={2} defaultValue={provider?.notes ?? ""} className={inputClass} />
      </Field>
      <div className="sm:col-span-2">
        <button className={buttonClass}>{submitLabel}</button>
      </div>
    </form>
  );
}
