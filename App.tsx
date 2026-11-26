import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Linking,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Platform,
  Pressable,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  type ScrollViewInstance,
  StatusBar,
  StyleSheet,
  Text,
  useWindowDimensions,
  View
} from "react-native";
import { CategoryPickerModal } from "./src/components/CategoryPickerModal";
import { CreateBudgetModal } from "./src/components/CreateBudgetModal";
import {
  FloatingTabBar,
  type MobileTab
} from "./src/components/FloatingTabBar";
import { ToastBanner, type ToastMessage } from "./src/components/ToastBanner";
import { AccountsScreen } from "./src/screens/AccountsScreen";
import { AuthScreen } from "./src/screens/AuthScreen";
import { BudgetsScreen } from "./src/screens/BudgetsScreen";
import { DashboardScreen } from "./src/screens/DashboardScreen";
import { TransactionsScreen } from "./src/screens/TransactionsScreen";
import {
  DEEP_LINK_CALLBACK_URI,
  mobileApiClient,
  type AuthTokensResponse
} from "./src/services/api";
import {
  getInitials,
  radius,
  ThemeProvider,
  TOP_SAFE_INSET,
  useTheme
} from "./src/theme";
import type {
  Alert,
  BankAccount,
  Budget,
  BudgetProgress,
  Category,
  DashboardData,
  Transaction,
  User
} from "./src/types";

const TAB_ORDER: MobileTab[] = [
  "dashboard",
  "accounts",
  "transactions",
  "budgets"
];

function AppContent() {
  const { mode, colors, toggleMode } = useTheme();
  const { width: windowWidth } = useWindowDimensions();
  const pagerRef = useRef<ScrollViewInstance | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [tab, setTab] = useState<MobileTab>("dashboard");

  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [accounts, setAccounts] = useState<BankAccount[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [budgetProgress, setBudgetProgress] = useState<
    Record<string, BudgetProgress>
  >({});
  const [alerts, setAlerts] = useState<Alert[]>([]);

  const [initialLoading, setInitialLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [connectingBank, setConnectingBank] = useState(false);
  const [syncingAccountId, setSyncingAccountId] = useState<string | null>(null);
  const [reconnectingAccountId, setReconnectingAccountId] = useState<
    string | null
  >(null);

  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [savingCategory, setSavingCategory] = useState(false);
  const [createBudgetOpen, setCreateBudgetOpen] = useState(false);
  const [savingBudget, setSavingBudget] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4500);
    return () => clearTimeout(timer);
  }, [toast]);

  const showToast = useCallback((type: ToastMessage["type"], text: string) => {
    setToast({ type, text });
  }, []);

  const refreshAll = useCallback(
    async (token: string, opts?: { silent?: boolean }) => {
      try {
        const [dash, accs, txs, cats, buds, alts, profile] = await Promise.all([
          mobileApiClient.getDashboard(token),
          mobileApiClient.listAccounts(token),
          mobileApiClient.listTransactions(token),
          mobileApiClient.getCategories(token),
          mobileApiClient.listBudgets(token),
          mobileApiClient.listAlerts(token),
          mobileApiClient.getProfile(token).catch(() => null)
        ]);
        setDashboard(dash);
        setAccounts(accs);
        setTransactions(txs);
        setCategories(cats);
        setBudgets(buds);
        setAlerts(alts);
        if (profile) setUser(profile);

        if (buds.length > 0) {
          const progressEntries = await Promise.all(
            buds.map(async (b) => {
              try {
                const prog = await mobileApiClient.getBudgetProgress(
                  token,
                  b.id
                );
                return [b.id, prog] as const;
              } catch {
                return null;
              }
            })
          );
          const nextMap: Record<string, BudgetProgress> = {};
          for (const entry of progressEntries) {
            if (entry) nextMap[entry[0]] = entry[1];
          }
          setBudgetProgress(nextMap);
        } else {
          setBudgetProgress({});
        }
      } catch (err) {
        if (!opts?.silent) {
          showToast(
            "error",
            err instanceof Error
              ? err.message
              : "No se pudieron actualizar los datos."
          );
        }
      }
    },
    [showToast]
  );

  function handleAuthenticated(res: AuthTokensResponse) {
    setAccessToken(res.access_token);
    if (res.user) setUser(res.user);
    setInitialLoading(true);
    void refreshAll(res.access_token, { silent: true }).finally(() =>
      setInitialLoading(false)
    );
  }

  async function handleLogout() {
    if (accessToken) {
      const platform = Platform.OS === "ios" ? "ios" : "android";
      await mobileApiClient
        .unregisterPushDevice(accessToken, `expo_${platform}_push_token`)
        .catch(() => undefined);
      await mobileApiClient.logout(accessToken).catch(() => undefined);
    }
    setAccessToken(null);
    setUser(null);
    setDashboard(null);
    setAccounts([]);
    setTransactions([]);
    setBudgets([]);
    setBudgetProgress({});
    setAlerts([]);
    setToast(null);
    setTab("dashboard");
  }

  async function handlePullToRefresh() {
    if (!accessToken) return;
    setRefreshing(true);
    await refreshAll(accessToken);
    setRefreshing(false);
  }

  async function handleConnectSandboxBank() {
    if (!accessToken || connectingBank) return;
    setConnectingBank(true);
    try {
      const req = await mobileApiClient.connectAccount(
        accessToken,
        "SANDBOXFINANCE_SFIN0000"
      );
      void Linking.canOpenURL(DEEP_LINK_CALLBACK_URI).catch(() => false);
      await mobileApiClient.completeAccount(accessToken, req.requisition_id);
      showToast(
        "success",
        "Cuenta Sandbox vinculada por IBAN y sincronización encolada."
      );
      await refreshAll(accessToken);
    } catch (err) {
      showToast(
        "error",
        err instanceof Error
          ? err.message
          : "No se pudo vincular la cuenta bancaria."
      );
    } finally {
      setConnectingBank(false);
    }
  }

  async function handleSyncAccount(accountId: string) {
    if (!accessToken || syncingAccountId) return;
    setSyncingAccountId(accountId);
    try {
      await mobileApiClient.triggerSync(accessToken, accountId);
      showToast("info", "Sincronización bancaria encolada.");
      await refreshAll(accessToken);
    } catch (err) {
      showToast(
        "error",
        err instanceof Error
          ? err.message
          : "Error al iniciar la sincronización."
      );
    } finally {
      setSyncingAccountId(null);
    }
  }

  async function handleReconnect90d(accountId: string) {
    if (!accessToken || reconnectingAccountId) return;
    setReconnectingAccountId(accountId);
    try {
      const req = await mobileApiClient.reconnectAccount(
        accessToken,
        accountId
      );
      await mobileApiClient.completeAccount(accessToken, req.requisition_id);
      showToast(
        "success",
        "Consentimiento PSD2 renovado por 90 días preservando tu historial."
      );
      await refreshAll(accessToken);
    } catch (err) {
      showToast(
        "error",
        err instanceof Error
          ? err.message
          : "No se pudo renovar el consentimiento PSD2."
      );
    } finally {
      setReconnectingAccountId(null);
    }
  }

  async function handleSelectCategory(categoryId: string) {
    if (!accessToken || !editingTx) return;
    setSavingCategory(true);
    try {
      await mobileApiClient.changeTransactionCategory(
        accessToken,
        editingTx.id,
        categoryId
      );
      setEditingTx(null);
      showToast("success", "Categoría actualizada correctamente.");
      await refreshAll(accessToken);
    } catch (err) {
      showToast(
        "error",
        err instanceof Error
          ? err.message
          : "No se pudo actualizar la categoría."
      );
    } finally {
      setSavingCategory(false);
    }
  }

  async function handleCreateBudget(categoryId: string, amountCents: number) {
    if (!accessToken) return;
    setSavingBudget(true);
    try {
      await mobileApiClient.createBudget(accessToken, categoryId, amountCents);
      setCreateBudgetOpen(false);
      showToast("success", "Presupuesto mensual creado.");
      await refreshAll(accessToken);
    } catch (err) {
      showToast(
        "error",
        err instanceof Error
          ? err.message
          : "No se pudo crear el presupuesto."
      );
    } finally {
      setSavingBudget(false);
    }
  }

  async function handleMarkAlertRead(alertId: string) {
    if (!accessToken) return;
    try {
      await mobileApiClient.markAlertRead(accessToken, alertId);
      setAlerts((prev) =>
        prev.map((a) => (a.id === alertId ? { ...a, is_read: true } : a))
      );
    } catch (err) {
      showToast(
        "error",
        err instanceof Error
          ? err.message
          : "No se pudo marcar la alerta como leída."
      );
    }
  }

  const navigateToTab = useCallback(
    (nextTab: MobileTab, animated = true) => {
      setTab(nextTab);
      const index = TAB_ORDER.indexOf(nextTab);
      if (index >= 0) {
        pagerRef.current?.scrollTo({ x: index * windowWidth, animated });
      }
    },
    [windowWidth]
  );

  useEffect(() => {
    const index = TAB_ORDER.indexOf(tab);
    if (index >= 0) {
      pagerRef.current?.scrollTo({ x: index * windowWidth, animated: false });
    }
  }, [windowWidth]);

  function handlePagerMomentumEnd(e: NativeSyntheticEvent<NativeScrollEvent>) {
    if (windowWidth <= 0) return;
    const index = Math.round(e.nativeEvent.contentOffset.x / windowWidth);
    const clamped = Math.max(0, Math.min(TAB_ORDER.length - 1, index));
    const nextTab = TAB_ORDER[clamped];
    if (nextTab && nextTab !== tab) {
      setTab(nextTab);
    }
  }

  const renderRefreshControl = () => (
    <RefreshControl
      refreshing={refreshing}
      onRefresh={handlePullToRefresh}
      tintColor={colors.primary}
      colors={[colors.primary]}
    />
  );

  const barStyle = mode === "dark" ? "light-content" : "dark-content";

  if (!accessToken) {
    return (
      <SafeAreaView style={[styles.screen, { backgroundColor: colors.bg }]}>
        <StatusBar barStyle={barStyle} />
        <AuthScreen onAuthenticated={handleAuthenticated} />
      </SafeAreaView>
    );
  }

  const unreadAlertsCount = alerts.filter((a) => !a.is_read).length;

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.bg }]}>
      <StatusBar barStyle={barStyle} />

      {/* Top App Header */}
      <View
        style={[
          styles.header,
          { backgroundColor: colors.surface, borderBottomColor: colors.border }
        ]}
      >
        <View style={styles.headerLeft}>
          <View
            style={[
              styles.avatar,
              {
                backgroundColor: colors.primarySoft,
                borderColor: colors.primaryBorder
              }
            ]}
          >
            <Text style={[styles.avatarText, { color: colors.primaryText }]}>
              {getInitials(user?.name)}
            </Text>
          </View>
          <View>
            <Text style={[styles.headerBrand, { color: colors.textPrimary }]}>
              Finperk
            </Text>
            <Text style={[styles.headerGreeting, { color: colors.textMuted }]}>
              Hola, {user?.name?.split(" ")[0] ?? "inversor"}
            </Text>
          </View>
        </View>

        <View style={styles.headerRight}>
          <Pressable
            style={({ pressed }) => [
              styles.headerIconBtn,
              { backgroundColor: colors.surfaceMuted },
              pressed && styles.pressed
            ]}
            onPress={toggleMode}
            accessibilityLabel={
              mode === "dark" ? "Cambiar a modo claro" : "Cambiar a modo oscuro"
            }
          >
            <Text
              style={[styles.headerIconText, { color: colors.textSecondary }]}
            >
              {mode === "dark" ? "☀" : "☾"}
            </Text>
          </Pressable>
          <Pressable
            style={({ pressed }) => [
              styles.headerIconBtn,
              { backgroundColor: colors.surfaceMuted },
              pressed && styles.pressed
            ]}
            onPress={handlePullToRefresh}
            accessibilityLabel="Actualizar datos"
          >
            <Text
              style={[styles.headerIconText, { color: colors.textSecondary }]}
            >
              ↻
            </Text>
          </Pressable>
          <Pressable
            style={({ pressed }) => [
              styles.logoutPill,
              { backgroundColor: colors.redSoft },
              pressed && styles.pressed
            ]}
            onPress={handleLogout}
          >
            <Text style={[styles.logoutText, { color: colors.redText }]}>
              Salir
            </Text>
          </Pressable>
        </View>
      </View>

      <ToastBanner toast={toast} onDismiss={() => setToast(null)} />

      {initialLoading ? (
        <View style={styles.centerLoader}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.loaderText, { color: colors.textMuted }]}>
            Cargando tus finanzas...
          </Text>
        </View>
      ) : (
        <ScrollView
          ref={pagerRef}
          horizontal
          pagingEnabled
          directionalLockEnabled
          nestedScrollEnabled
          bounces={false}
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={handlePagerMomentumEnd}
          scrollEventThrottle={16}
          style={styles.content}
        >
          <ScrollView
            style={[styles.page, { width: windowWidth }]}
            contentContainerStyle={styles.contentInner}
            showsVerticalScrollIndicator={false}
            nestedScrollEnabled
            refreshControl={renderRefreshControl()}
          >
            <DashboardScreen
              dashboard={dashboard}
              accounts={accounts}
              transactions={transactions}
              categories={categories}
              alerts={alerts}
              syncingAccountId={syncingAccountId}
              onConnectBank={handleConnectSandboxBank}
              onSyncAccount={handleSyncAccount}
              onNavigateTab={(next) => navigateToTab(next)}
              onSelectTransaction={(tx) => setEditingTx(tx)}
            />
          </ScrollView>

          <ScrollView
            style={[styles.page, { width: windowWidth }]}
            contentContainerStyle={styles.contentInner}
            showsVerticalScrollIndicator={false}
            nestedScrollEnabled
            refreshControl={renderRefreshControl()}
          >
            <AccountsScreen
              accounts={accounts}
              connecting={connectingBank}
              syncingAccountId={syncingAccountId}
              reconnectingAccountId={reconnectingAccountId}
              onConnectBank={handleConnectSandboxBank}
              onSyncAccount={handleSyncAccount}
              onReconnectAccount={handleReconnect90d}
            />
          </ScrollView>

          <ScrollView
            style={[styles.page, { width: windowWidth }]}
            contentContainerStyle={styles.contentInner}
            showsVerticalScrollIndicator={false}
            nestedScrollEnabled
            refreshControl={renderRefreshControl()}
          >
            <TransactionsScreen
              transactions={transactions}
              accounts={accounts}
              onSelectTransaction={(tx) => setEditingTx(tx)}
              onConnectBank={handleConnectSandboxBank}
            />
          </ScrollView>

          <ScrollView
            style={[styles.page, { width: windowWidth }]}
            contentContainerStyle={styles.contentInner}
            showsVerticalScrollIndicator={false}
            nestedScrollEnabled
            refreshControl={renderRefreshControl()}
          >
            <BudgetsScreen
              budgets={budgets}
              progressMap={budgetProgress}
              categories={categories}
              alerts={alerts}
              onOpenCreateBudget={() => setCreateBudgetOpen(true)}
              onMarkAlertRead={handleMarkAlertRead}
            />
          </ScrollView>
        </ScrollView>
      )}

      <FloatingTabBar
        activeTab={tab}
        unreadAlertsCount={unreadAlertsCount}
        onSelectTab={(next) => navigateToTab(next)}
      />

      <CategoryPickerModal
        transaction={editingTx}
        categories={categories}
        saving={savingCategory}
        onSelect={handleSelectCategory}
        onClose={() => setEditingTx(null)}
      />

      <CreateBudgetModal
        visible={createBudgetOpen}
        categories={categories}
        saving={savingBudget}
        onCreate={handleCreateBudget}
        onClose={() => setCreateBudgetOpen(false)}
      />
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    paddingTop: TOP_SAFE_INSET
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 11,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center"
  },
  avatarText: {
    fontSize: 13,
    fontWeight: "800"
  },
  headerBrand: {
    fontSize: 17,
    fontWeight: "800",
    letterSpacing: -0.3
  },
  headerGreeting: {
    fontSize: 12,
    marginTop: 1
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8
  },
  headerIconBtn: {
    width: 34,
    height: 34,
    borderRadius: radius.sm,
    alignItems: "center",
    justifyContent: "center"
  },
  headerIconText: {
    fontSize: 16,
    fontWeight: "700"
  },
  logoutPill: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radius.sm
  },
  logoutText: {
    fontSize: 12,
    fontWeight: "700"
  },
  pressed: {
    opacity: 0.75
  },
  centerLoader: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12
  },
  loaderText: {
    fontSize: 14,
    fontWeight: "600"
  },
  content: {
    flex: 1
  },
  page: {
    flex: 1
  },
  contentInner: {
    paddingHorizontal: 16,
    paddingBottom: 118
  }
});
