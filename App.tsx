import React, { useState } from "react";
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { AuthScreen } from "./src/screens/AuthScreen";
import {
  DEEP_LINK_CALLBACK_URI,
  mobileApiClient,
  type AuthTokensResponse
} from "./src/services/api";
import {
  eurosToCents,
  formatCentsToEUR,
  type Alert,
  type BankAccount,
  type Budget,
  type Category,
  type DashboardData,
  type Transaction
} from "./src/types";

type MobileTab = "dashboard" | "accounts" | "transactions" | "budgets";

export default function App() {
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [tab, setTab] = useState<MobileTab>("dashboard");
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [accounts, setAccounts] = useState<BankAccount[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  async function refreshAll(token: string) {
    try {
      const [dash, accs, txs, cats, buds, alts] = await Promise.all([
        mobileApiClient.getDashboard(token),
        mobileApiClient.listAccounts(token),
        mobileApiClient.listTransactions(token),
        mobileApiClient.getCategories(token),
        mobileApiClient.listBudgets(token),
        mobileApiClient.listAlerts(token)
      ]);
      setDashboard(dash);
      setAccounts(accs);
      setTransactions(txs);
      setCategories(cats);
      setBudgets(buds);
      setAlerts(alts);
    } catch {
      // ignore offline in dev preview
    }
  }

  function handleAuthenticated(res: AuthTokensResponse) {
    setAccessToken(res.access_token);
    void refreshAll(res.access_token);
  }

  async function handleConnectSandboxBank() {
    if (!accessToken) return;
    const req = await mobileApiClient.connectAccount(
      accessToken,
      "SANDBOXFINANCE_SFIN0000"
    );
    // Support deep link callback finperk://accounts/callback or instant Sandbox completion
    void Linking.canOpenURL(DEEP_LINK_CALLBACK_URI).catch(() => false);
    await mobileApiClient.completeAccount(accessToken, req.requisition_id);
    setStatusMsg("Cuenta Sandbox vinculada por IBAN y sync encolada.");
    await refreshAll(accessToken);
  }

  async function handleReconnect90d(accountId: string) {
    if (!accessToken) return;
    const req = await mobileApiClient.reconnectAccount(accessToken, accountId);
    await mobileApiClient.completeAccount(accessToken, req.requisition_id);
    setStatusMsg("Consentimiento PSD2 renovado por 90 días preservando historial.");
    await refreshAll(accessToken);
  }

  async function handleQuickCreateBudget() {
    if (!accessToken) return;
    await mobileApiClient.createBudget(accessToken, "cat_shopping", eurosToCents(350));
    await refreshAll(accessToken);
  }

  if (!accessToken) {
    return (
      <View style={styles.screen}>
        <AuthScreen onAuthenticated={handleAuthenticated} />
      </View>
    );
  }

  const summary = dashboard?.summary ?? {
    total_balance: 0,
    monthly_income: 0,
    monthly_expenses: 0,
    monthly_savings: 0
  };

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Finperk</Text>
        <Pressable onPress={() => setAccessToken(null)}>
          <Text style={styles.logoutText}>Salir</Text>
        </Pressable>
      </View>

      {statusMsg && (
        <View style={styles.banner}>
          <Text style={styles.bannerText}>{statusMsg}</Text>
        </View>
      )}

      <ScrollView style={styles.content}>
        {tab === "dashboard" && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Saldo Total Consolidado</Text>
            <Text style={styles.bigAmount}>{formatCentsToEUR(summary.total_balance)}</Text>
            <View style={styles.row}>
              <View style={styles.kpiCard}>
                <Text style={styles.kpiLabel}>Ingresos</Text>
                <Text style={[styles.kpiVal, { color: "#16a34a" }]}>
                  {formatCentsToEUR(summary.monthly_income)}
                </Text>
              </View>
              <View style={styles.kpiCard}>
                <Text style={styles.kpiLabel}>Gastos (sin traspasos)</Text>
                <Text style={[styles.kpiVal, { color: "#dc2626" }]}>
                  {formatCentsToEUR(summary.monthly_expenses)}
                </Text>
              </View>
            </View>
          </View>
        )}

        {tab === "accounts" && (
          <View style={styles.section}>
            <Pressable style={styles.primaryBtn} onPress={handleConnectSandboxBank}>
              <Text style={styles.primaryBtnText}>
                + Conectar Banco GoCardless ({DEEP_LINK_CALLBACK_URI})
              </Text>
            </Pressable>
            {accounts.map((acc) => (
              <View key={acc.id} style={styles.itemCard}>
                <Text style={styles.itemTitle}>
                  {acc.display_name || acc.institution_name} ({acc.iban})
                </Text>
                <Text style={styles.itemSub}>
                  Saldo: {formatCentsToEUR(acc.balance, acc.currency)} · Estado: {acc.status}
                </Text>
                <Pressable
                  style={styles.secondaryBtn}
                  onPress={() => handleReconnect90d(acc.id)}
                >
                  <Text style={styles.secondaryBtnText}>Renovar PSD2 90d (/reconnect)</Text>
                </Pressable>
              </View>
            ))}
          </View>
        )}

        {tab === "transactions" && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              Movimientos Confirmados ({transactions.length})
            </Text>
            {transactions.map((tx) => (
              <View key={tx.id} style={styles.itemCard}>
                <Text style={styles.itemTitle}>{tx.description}</Text>
                <Text style={styles.itemSub}>
                  {tx.date} · {tx.category?.name ?? "Sin categoría"} ({tx.category_source ?? "jev"}) ·{" "}
                  {formatCentsToEUR(tx.amount, tx.currency)}
                </Text>
                {categories.length > 0 && (
                  <View style={styles.chipRow}>
                    {categories.slice(0, 4).map((c) => (
                      <Pressable
                        key={c.id}
                        style={styles.chip}
                        onPress={async () => {
                          await mobileApiClient.changeTransactionCategory(
                            accessToken,
                            tx.id,
                            c.id
                          );
                          await refreshAll(accessToken);
                        }}
                      >
                        <Text style={styles.chipText}>{c.name}</Text>
                      </Pressable>
                    ))}
                  </View>
                )}
              </View>
            ))}
          </View>
        )}

        {tab === "budgets" && (
          <View style={styles.section}>
            <Pressable style={styles.primaryBtn} onPress={handleQuickCreateBudget}>
              <Text style={styles.primaryBtnText}>
                + Crear Presupuesto Shopping (350,00 €)
              </Text>
            </Pressable>
            {budgets.map((b) => (
              <View key={b.id} style={styles.itemCard}>
                <Text style={styles.itemTitle}>{b.category_name}</Text>
                <Text style={styles.itemSub}>Límite: {formatCentsToEUR(b.amount)}</Text>
              </View>
            ))}
            <Text style={[styles.sectionTitle, { marginTop: 14 }]}>
              Alertas ({alerts.length})
            </Text>
            {alerts.map((a) => (
              <View key={a.id} style={styles.itemCard}>
                <Text style={styles.itemTitle}>[{a.period}] {a.message}</Text>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      <View style={styles.tabBar}>
        {(["dashboard", "accounts", "transactions", "budgets"] as MobileTab[]).map((t) => (
          <Pressable key={t} style={styles.tabBtn} onPress={() => setTab(t)}>
            <Text style={tab === t ? styles.tabTextActive : styles.tabText}>{t}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#f8fafc", paddingTop: 40 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderColor: "#e2e8f0"
  },
  headerTitle: { fontSize: 20, fontWeight: "700", color: "#0f172a" },
  logoutText: { color: "#dc2626", fontWeight: "600" },
  banner: { backgroundColor: "#dcfce7", padding: 10, marginHorizontal: 16, marginTop: 10, borderRadius: 8 },
  bannerText: { color: "#166534", fontSize: 13 },
  content: { flex: 1, paddingHorizontal: 16 },
  section: { paddingVertical: 14 },
  sectionTitle: { fontSize: 15, fontWeight: "600", color: "#475569", marginBottom: 6 },
  bigAmount: { fontSize: 28, fontWeight: "700", color: "#0f172a", marginBottom: 14 },
  row: { flexDirection: "row", gap: 10 },
  kpiCard: {
    flex: 1,
    backgroundColor: "#ffffff",
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#e2e8f0"
  },
  kpiLabel: { fontSize: 12, color: "#64748b" },
  kpiVal: { fontSize: 16, fontWeight: "700", marginTop: 4 },
  primaryBtn: {
    backgroundColor: "#2563eb",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 12
  },
  primaryBtnText: { color: "#ffffff", fontWeight: "700", fontSize: 13 },
  secondaryBtn: {
    marginTop: 8,
    padding: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#cbd5e1",
    alignItems: "center"
  },
  secondaryBtnText: { fontSize: 12, color: "#0f172a", fontWeight: "600" },
  itemCard: {
    backgroundColor: "#ffffff",
    padding: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    marginBottom: 10
  },
  itemTitle: { fontSize: 14, fontWeight: "700", color: "#0f172a" },
  itemSub: { fontSize: 12, color: "#64748b", marginTop: 4 },
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 8 },
  chip: { backgroundColor: "#f1f5f9", paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  chipText: { fontSize: 11, color: "#0f172a" },
  tabBar: {
    flexDirection: "row",
    borderTopWidth: 1,
    borderColor: "#e2e8f0",
    backgroundColor: "#ffffff",
    paddingVertical: 12
  },
  tabBtn: { flex: 1, alignItems: "center" },
  tabText: { fontSize: 12, color: "#64748b", textTransform: "capitalize" },
  tabTextActive: { fontSize: 12, color: "#2563eb", fontWeight: "700", textTransform: "capitalize" }
});
