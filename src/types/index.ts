export interface User {
  id: string;
  email: string;
  name: string;
  created_at: string;
}

export interface Category {
  id: string;
  name: string;
  color: string;
  icon: string;
}

export interface BankAccount {
  id: string;
  institution_id: string;
  institution_name: string;
  iban: string;
  currency: string;
  owner_name: string;
  display_name: string;
  product: string;
  /** Balance in integer cents (e.g., 150000 = 1500.00 EUR) */
  balance: number;
  status: "enabled" | "expired" | "deleted" | "blocked";
  access_expires_at: string;
}

export interface Transaction {
  id: string;
  account_id: string;
  date: string;
  /** Monetary amount in integer cents (e.g., -2550 = -25.50 EUR) */
  amount: number;
  currency: string;
  description: string;
  category: Category | null;
  category_source: "jev" | "manual" | "keyword" | null;
  is_internal_transfer: boolean;
  balance: number;
  created_at: string;
}

export interface Budget {
  id: string;
  category_id: string;
  category_name: string;
  /** Monthly limit in integer cents */
  amount: number;
  period: "monthly";
  start_date: string;
  created_at: string;
}

export interface Alert {
  id: string;
  budget_id?: string;
  account_id?: string;
  type:
    | "budget_exceeded"
    | "budget_threshold"
    | "unusual_spending"
    | "account_consent_expiring"
    | "account_expired";
  period: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export function formatCentsToEUR(amountCents: number, currency = "EUR"): string {
  const euros = amountCents / 100;
  return new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency
  }).format(euros);
}

export function eurosToCents(euros: number): number {
  return Math.round(euros * 100);
}
