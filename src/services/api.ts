import { NativeModules, Platform } from "react-native";
import type {
  Alert,
  BankAccount,
  BankInstitution,
  Budget,
  BudgetProgress,
  Category,
  DashboardData,
  Transaction,
  User
} from "../types";

declare const process: { env: Record<string, string | undefined> };

export function getApiBaseUrl(): string {
  const configured = process.env.EXPO_PUBLIC_API_URL?.trim();
  if (configured) {
    return configured.replace(/\/+$/, "");
  }

  // In Expo Go / React Native dev mode, infer the PC's LAN IP from Metro's scriptURL
  // (e.g. "http://192.168.1.42:8081/...") so physical devices reach the host backend.
  try {
    const sourceCode = NativeModules?.SourceCode as
      | { scriptURL?: string; getConstants?: () => { scriptURL?: string } }
      | undefined;
    const scriptURL = sourceCode?.getConstants?.()?.scriptURL ?? sourceCode?.scriptURL;
    if (scriptURL) {
      const match = scriptURL.match(/^https?:\/\/([^:/]+)/i);
      const host = match?.[1];
      if (host && host !== "localhost" && host !== "127.0.0.1") {
        return `http://${host}:8080/api/v1`;
      }
    }
  } catch {
    // Fall back below when NativeModules is unavailable
  }

  if (Platform.OS === "android") {
    return "http://10.0.2.2:8080/api/v1";
  }

  return "http://localhost:8080/api/v1";
}

export const DEEP_LINK_CALLBACK_URI = "finperk://accounts/callback";

export interface AuthTokensResponse {
  user?: User;
  access_token: string;
  refresh_token: string;
}

export interface RequisitionLinkResponse {
  requisition_id: string;
  link: string;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${getApiBaseUrl()}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {})
    }
  });
  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new Error(body?.error?.message ?? `HTTP error ${res.status}`);
  }
  if (res.status === 204) {
    return undefined as T;
  }
  const envelope = (await res.json()) as { data: T };
  return envelope.data;
}

function authHeader(accessToken: string): Record<string, string> {
  return { Authorization: `Bearer ${accessToken}` };
}

export const mobileApiClient = {
  register: (email: string, password: string, name: string) =>
    request<AuthTokensResponse>("/auth/register", {
      method: "POST",
      body: JSON.stringify({ email, password, name })
    }),

  login: (email: string, password: string) =>
    request<AuthTokensResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password })
    }),

  logout: (accessToken: string) =>
    request<void>("/auth/logout", {
      method: "POST",
      headers: authHeader(accessToken)
    }),

  getProfile: (accessToken: string) =>
    request<User>("/auth/me", { headers: authHeader(accessToken) }),

  getCategories: (accessToken: string) =>
    request<Category[]>("/categories", { headers: authHeader(accessToken) }),

  // Push Notifications (FCM / APNs)
  registerPushDevice: (accessToken: string, token: string, platform: "android" | "ios") =>
    request<{ registered: boolean }>("/notifications/devices", {
      method: "POST",
      headers: authHeader(accessToken),
      body: JSON.stringify({ token, platform })
    }),

  unregisterPushDevice: (accessToken: string, token: string) =>
    request<void>("/notifications/devices", {
      method: "DELETE",
      headers: authHeader(accessToken),
      body: JSON.stringify({ token })
    }),

  // GoCardless PSD2 Bank Linking via Deep Link
  listBanks: (accessToken: string, country = "ES") =>
    request<BankInstitution[]>(`/banks?country=${encodeURIComponent(country)}`, {
      headers: authHeader(accessToken)
    }),

  connectAccount: (accessToken: string, institutionId: string) =>
    request<RequisitionLinkResponse>("/accounts/connect", {
      method: "POST",
      headers: authHeader(accessToken),
      body: JSON.stringify({
        institution_id: institutionId,
        redirect_uri: DEEP_LINK_CALLBACK_URI
      })
    }),

  reconnectAccount: (accessToken: string, accountId: string) =>
    request<RequisitionLinkResponse>(`/accounts/${accountId}/reconnect`, {
      method: "POST",
      headers: authHeader(accessToken),
      body: JSON.stringify({ redirect_uri: DEEP_LINK_CALLBACK_URI })
    }),

  completeAccount: (accessToken: string, requisitionId: string) =>
    request<BankAccount[]>("/accounts/complete", {
      method: "POST",
      headers: authHeader(accessToken),
      body: JSON.stringify({ requisition_id: requisitionId })
    }),

  listAccounts: (accessToken: string) =>
    request<BankAccount[]>("/accounts", { headers: authHeader(accessToken) }),

  triggerSync: (accessToken: string, accountId: string) =>
    request<{ sync_id: string; status: string }>(`/accounts/${accountId}/sync`, {
      method: "POST",
      headers: authHeader(accessToken)
    }),

  // Transactions & Recategorization
  listTransactions: (accessToken: string) =>
    request<Transaction[]>("/transactions", { headers: authHeader(accessToken) }),

  changeTransactionCategory: (accessToken: string, txId: string, categoryId: string) =>
    request<{ id: string; category: Category; category_source: string }>(
      `/transactions/${txId}/category`,
      {
        method: "PATCH",
        headers: authHeader(accessToken),
        body: JSON.stringify({ category_id: categoryId })
      }
    ),

  // Budgets, Alerts & Dashboard
  listBudgets: (accessToken: string) =>
    request<Budget[]>("/budgets", { headers: authHeader(accessToken) }),

  createBudget: (accessToken: string, categoryId: string, amountCents: number) =>
    request<Budget>("/budgets", {
      method: "POST",
      headers: authHeader(accessToken),
      body: JSON.stringify({ category_id: categoryId, amount: amountCents, period: "monthly" })
    }),

  getBudgetProgress: (accessToken: string, budgetId: string) =>
    request<BudgetProgress>(`/budgets/${budgetId}/progress`, {
      headers: authHeader(accessToken)
    }),

  listAlerts: (accessToken: string) =>
    request<Alert[]>("/alerts", { headers: authHeader(accessToken) }),

  markAlertRead: (accessToken: string, alertId: string) =>
    request<Alert>(`/alerts/${alertId}/read`, {
      method: "PATCH",
      headers: authHeader(accessToken)
    }),

  getDashboard: (accessToken: string) =>
    request<DashboardData>("/dashboard", { headers: authHeader(accessToken) })
};
