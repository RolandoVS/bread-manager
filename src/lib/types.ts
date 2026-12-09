export type UserRole = "staff" | "manager" | "owner";
export type BreadUnit = "piece" | "tray";
export type BreadCategory = "hot_bread" | "cold_bread" | "cookies" | "baguettes" | "other";
export type OrderMode = "scheduled" | "anytime";
export type PaymentTerms = "weekly" | "on_delivery";

export interface Profile {
  id: string;
  full_name: string;
  phone: string | null;
  role: UserRole;
  branch_id: string | null;
}

export interface Bread {
  id: string;
  name: string;
  category: BreadCategory;
  unit: BreadUnit;
  pieces_per_tray: number | null;
  par_level: number | null;
  active: boolean;
  sort_order: number;
}

export interface Provider {
  id: string;
  name: string;
  contact_name: string | null;
  whatsapp: string | null;
  order_mode: OrderMode;
  lead_time_hours: number;
  delivery_days: number[];
  cutoff_time: string | null;
  payment_terms: PaymentTerms;
  min_order: number | null;
  notes: string | null;
  active: boolean;
}

export interface ProviderPrice {
  id: string;
  provider_id: string;
  bread_id: string;
  price_mxn: number;
  valid_from: string;
}

export const ROLE_LABEL: Record<UserRole, string> = {
  staff: "Personal",
  manager: "Gerente",
  owner: "Dueño",
};

export const CATEGORY_LABEL: Record<BreadCategory, string> = {
  hot_bread: "Pan caliente",
  cold_bread: "Pan frío",
  cookies: "Galletas",
  baguettes: "Baguettes",
  other: "Otros",
};

export const UNIT_LABEL: Record<BreadUnit, string> = { piece: "Pieza", tray: "Charola" };

export const PAYMENT_LABEL: Record<PaymentTerms, string> = {
  weekly: "Semanal",
  on_delivery: "Contra entrega",
};

export const DAY_LABEL = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];

export function describeOrderRule(p: Pick<Provider, "order_mode" | "lead_time_hours" | "delivery_days">) {
  if (p.order_mode === "scheduled") {
    const days =
      p.delivery_days.length === 7
        ? "todos los días"
        : p.delivery_days.map((d) => DAY_LABEL[d]).join(", ") || "sin días";
    return `Pedir ${p.lead_time_hours} h antes · entrega ${days}`;
  }
  return `Pedir cuando sea · entrega en ${p.lead_time_hours} h`;
}
