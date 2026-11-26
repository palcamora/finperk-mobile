import React, { useState } from "react";
import {
  ActivityIndicator,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View
} from "react-native";
import { EmptyState } from "../components/EmptyState";
import {
  formatShortDate,
  getDaysUntil,
  getInitials,
  maskIban,
  radius,
  useTheme
} from "../theme";
import {
  formatCentsToEUR,
  type Alert,
  type BankAccount,
  type Category,
  type DashboardData,
  type Transaction
} from "../types";

interface DashboardScreenProps {
  dashboard: DashboardData | null;
  accounts: BankAccount[];
  transactions: Transaction[];
  categories: Category[];
  alerts: Alert[];
  syncingAccountId: string | null;
  onConnectBank: () => void;
  onSyncAccount: (accountId: string) => void;
  onNavigateTab: (tab: "accounts" | "transactions" | "budgets") => void;
  onSelectTransaction: (tx: Transaction) => void;
}

const FALLBACK_BAR_COLORS = [
  "#3B82F6",
  "#10B981",
  "#F59E0B",
  "#8B5CF6",
  "#EC4899",
  "#06B6D4"
];

const ACCOUNT_ACCENTS = ["#10B981", "#6366F1", "#F59E0B", "#06B6D4", "#EC4899"];
const CARD_GAP = 12;

export function DashboardScreen({
  dashboard,
  accounts,
  transactions,
  categories,
  alerts,
  syncingAccountId,
  onConnectBank,
  onSyncAccount,
  onNavigateTab,
  onSelectTransaction
}: DashboardScreenProps) {
  const { colors, shadows } = useTheme();
  const { width: windowWidth } = useWindowDimensions();
  const [activeCardIndex, setActiveCardIndex] = useState(0);

  const hasCarousel = accounts.length > 0;
  // Leave a subtle peek of the next card when multiple cards exist
  const cardWidth = hasCarousel
    ? Math.max(280, windowWidth - 48)
    : Math.max(280, windowWidth - 32);
  const snapInterval = cardWidth + CARD_GAP;
  const totalCards = 1 + accounts.length;

  function handleCarouselScroll(e: NativeSyntheticEvent<NativeScrollEvent>) {
    const offsetX = e.nativeEvent.contentOffset.x;
    const idx = Math.round(offsetX / snapInterval);
    const clamped = Math.max(0, Math.min(totalCards - 1, idx));
    if (clamped !== activeCardIndex) {
      setActiveCardIndex(clamped);
    }
  }

  const summary = dashboard?.summary ?? {
    total_balance: 0,
    monthly_income: 0,
    monthly_expenses: 0,
    monthly_savings: 0
  };

  const savingsPositive = summary.monthly_savings >= 0;
  const savingsRate =
    summary.monthly_income > 0
      ? Math.round((summary.monthly_savings / summary.monthly_income) * 100)
      : null;

  const absExpenses = Math.abs(summary.monthly_expenses);
  const totalFlow = summary.monthly_income + absExpenses;
  const incomeRatio =
    totalFlow > 0 ? Math.round((summary.monthly_income / totalFlow) * 100) : 50;

  const recentTxs = (
    dashboard?.recent_transactions?.length
      ? dashboard.recent_transactions
      : transactions
  ).slice(0, 5);

  const spendingByCategory = [...(dashboard?.spending_by_category ?? [])]
    .sort((a, b) => Math.abs(b.total) - Math.abs(a.total))
    .slice(0, 5);

  const unreadAlerts = alerts.filter((a) => !a.is_read);
  const categoryColorMap = new Map(categories.map((c) => [c.id, c.color]));

  const statusMeta: Record<
    BankAccount["status"],
    { label: string; bg: string; text: string }
  > = {
    enabled: {
      label: "Activa",
      bg: colors.emeraldSoft,
      text: colors.emeraldText
    },
    expired: {
      label: "Caducada",
      bg: colors.amberSoft,
      text: colors.amberText
    },
    blocked: {
      label: "Bloqueada",
      bg: colors.redSoft,
      text: colors.redText
    },
    deleted: {
      label: "Eliminada",
      bg: colors.surfaceMuted,
      text: colors.textMuted
    }
  };

  return (
    <View style={styles.container}>
      {/* Horizontal Swipeable Cards Carousel: Total Summary + 1 card per connected account */}
      <View style={styles.carouselSection}>
        <ScrollView
          horizontal
          nestedScrollEnabled
          showsHorizontalScrollIndicator={false}
          decelerationRate="fast"
          snapToInterval={snapInterval}
          snapToAlignment="start"
          onScroll={handleCarouselScroll}
          scrollEventThrottle={16}
          style={styles.carouselBleed}
          contentContainerStyle={styles.carouselContent}
        >
          {/* Card 0: Consolidated Total Balance */}
          <View
            style={[
              styles.heroCard,
              shadows.elevated,
              {
                width: cardWidth,
                backgroundColor: colors.heroBg,
                borderColor: colors.heroBorder
              }
            ]}
          >
            <View
              style={[styles.heroAccentBar, { backgroundColor: colors.primary }]}
            />
            <View style={styles.heroBody}>
              <View style={styles.heroTopRow}>
                <Text style={[styles.heroLabel, { color: colors.textMuted }]}>
                  Saldo total consolidado
                </Text>
                <View
                  style={[
                    styles.accountsPill,
                    {
                      backgroundColor: colors.primarySoft,
                      borderColor: colors.primaryBorder
                    }
                  ]}
                >
                  <Text
                    style={[
                      styles.accountsPillText,
                      { color: colors.primaryText }
                    ]}
                  >
                    {accounts.length}{" "}
                    {accounts.length === 1 ? "cuenta" : "cuentas"}
                  </Text>
                </View>
              </View>

              <Text style={[styles.heroBalance, { color: colors.textPrimary }]}>
                {formatCentsToEUR(summary.total_balance)}
              </Text>

              <View style={styles.savingsRow}>
                <View
                  style={[
                    styles.savingsBadge,
                    {
                      backgroundColor: savingsPositive
                        ? colors.emeraldSoft
                        : colors.redSoft,
                      borderColor: savingsPositive
                        ? colors.emeraldBorder
                        : colors.redBorder
                    }
                  ]}
                >
                  <Text
                    style={[
                      styles.savingsBadgeText,
                      {
                        color: savingsPositive
                          ? colors.emeraldText
                          : colors.redText
                      }
                    ]}
                  >
                    {savingsPositive ? "▲" : "▼"} Ahorro del mes:{" "}
                    {formatCentsToEUR(summary.monthly_savings)}
                    {savingsRate !== null ? ` (${savingsRate}%)` : ""}
                  </Text>
                </View>
              </View>

              <View style={styles.heroActions}>
                <Pressable
                  style={({ pressed }) => [
                    styles.heroPrimaryAction,
                    { backgroundColor: colors.primary },
                    pressed && styles.pressed
                  ]}
                  onPress={onConnectBank}
                >
                  <Text
                    style={[
                      styles.heroPrimaryActionText,
                      { color: colors.onPrimary }
                    ]}
                  >
                    + Conectar banco
                  </Text>
                </Pressable>
                <Pressable
                  style={({ pressed }) => [
                    styles.heroSecondaryAction,
                    {
                      backgroundColor: colors.surfaceMuted,
                      borderColor: colors.border
                    },
                    pressed && styles.pressed
                  ]}
                  onPress={() => onNavigateTab("transactions")}
                >
                  <Text
                    style={[
                      styles.heroSecondaryActionText,
                      { color: colors.textPrimary }
                    ]}
                  >
                    Ver movimientos
                  </Text>
                </Pressable>
              </View>
            </View>
          </View>

          {/* Cards 1..N: Individual Connected Accounts */}
          {accounts.map((acc, idx) => {
            const accent = ACCOUNT_ACCENTS[idx % ACCOUNT_ACCENTS.length];
            const status = statusMeta[acc.status] ?? statusMeta.enabled;
            const daysLeft = getDaysUntil(acc.access_expires_at);
            const expiringSoon = daysLeft !== null && daysLeft <= 15;
            const isSyncing = syncingAccountId === acc.id;

            return (
              <View
                key={acc.id}
                style={[
                  styles.heroCard,
                  shadows.elevated,
                  {
                    width: cardWidth,
                    backgroundColor: colors.heroBg,
                    borderColor: colors.border
                  }
                ]}
              >
                <View
                  style={[styles.heroAccentBar, { backgroundColor: accent }]}
                />
                <View style={styles.heroBody}>
                  <View style={styles.accountCardTop}>
                    <View
                      style={[
                        styles.bankMiniAvatar,
                        { backgroundColor: `${accent}20` }
                      ]}
                    >
                      <Text style={[styles.bankMiniText, { color: accent }]}>
                        {getInitials(acc.institution_name || acc.display_name)}
                      </Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text
                        style={[
                          styles.accountCardTitle,
                          { color: colors.textPrimary }
                        ]}
                        numberOfLines={1}
                      >
                        {acc.display_name || acc.institution_name}
                      </Text>
                      <Text
                        style={[
                          styles.accountCardIban,
                          { color: colors.textMuted }
                        ]}
                        numberOfLines={1}
                      >
                        {maskIban(acc.iban)}
                      </Text>
                    </View>
                    <View
                      style={[
                        styles.statusPill,
                        { backgroundColor: status.bg }
                      ]}
                    >
                      <Text
                        style={[styles.statusPillText, { color: status.text }]}
                      >
                        {status.label}
                      </Text>
                    </View>
                  </View>

                  <Text
                    style={[styles.heroBalance, { color: colors.textPrimary }]}
                  >
                    {formatCentsToEUR(acc.balance, acc.currency)}
                  </Text>

                  <View style={styles.savingsRow}>
                    <View
                      style={[
                        styles.savingsBadge,
                        {
                          backgroundColor: expiringSoon
                            ? colors.amberSoft
                            : colors.surfaceMuted,
                          borderColor: expiringSoon
                            ? colors.amberBorder
                            : colors.border
                        }
                      ]}
                    >
                      <Text
                        style={[
                          styles.savingsBadgeText,
                          {
                            color: expiringSoon
                              ? colors.amberText
                              : colors.textSecondary
                          }
                        ]}
                      >
                        {daysLeft !== null
                          ? daysLeft > 0
                            ? `Consentimiento PSD2 · ${daysLeft} días`
                            : "Consentimiento PSD2 caducado"
                          : acc.product || acc.institution_name}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.heroActions}>
                    <Pressable
                      style={({ pressed }) => [
                        styles.heroPrimaryAction,
                        {
                          backgroundColor: colors.primarySoft,
                          borderWidth: 1,
                          borderColor: colors.primaryBorder
                        },
                        (pressed || isSyncing) && styles.pressed
                      ]}
                      disabled={isSyncing}
                      onPress={() => onSyncAccount(acc.id)}
                    >
                      {isSyncing ? (
                        <ActivityIndicator
                          color={colors.primary}
                          size="small"
                        />
                      ) : (
                        <Text
                          style={[
                            styles.heroPrimaryActionText,
                            { color: colors.primaryText }
                          ]}
                        >
                          ↻ Sincronizar
                        </Text>
                      )}
                    </Pressable>
                    <Pressable
                      style={({ pressed }) => [
                        styles.heroSecondaryAction,
                        {
                          backgroundColor: colors.surfaceMuted,
                          borderColor: colors.border
                        },
                        pressed && styles.pressed
                      ]}
                      onPress={() => onNavigateTab("accounts")}
                    >
                      <Text
                        style={[
                          styles.heroSecondaryActionText,
                          { color: colors.textPrimary }
                        ]}
                      >
                        Gestionar
                      </Text>
                    </Pressable>
                  </View>
                </View>
              </View>
            );
          })}
        </ScrollView>

        {/* Pagination Dots */}
        {totalCards > 1 && (
          <View style={styles.dotsRow}>
            {Array.from({ length: totalCards }).map((_, i) => {
              const active = i === activeCardIndex;
              return (
                <View
                  key={i}
                  style={[
                    styles.dot,
                    {
                      width: active ? 20 : 6,
                      backgroundColor: active
                        ? colors.primary
                        : colors.border
                    }
                  ]}
                />
              );
            })}
          </View>
        )}
      </View>

      {/* Monthly Cashflow KPIs */}
      <View style={styles.kpiRow}>
        <View
          style={[
            styles.kpiCard,
            shadows.card,
            { backgroundColor: colors.surface, borderColor: colors.border }
          ]}
        >
          <View style={styles.kpiHeader}>
            <View
              style={[styles.kpiIcon, { backgroundColor: colors.emeraldSoft }]}
            >
              <Text style={[styles.kpiIconText, { color: colors.emeraldText }]}>
                ↗
              </Text>
            </View>
            <Text style={[styles.kpiLabel, { color: colors.textMuted }]}>
              Ingresos mes
            </Text>
          </View>
          <Text style={[styles.kpiValue, { color: colors.emeraldText }]}>
            {formatCentsToEUR(summary.monthly_income)}
          </Text>
        </View>

        <View
          style={[
            styles.kpiCard,
            shadows.card,
            { backgroundColor: colors.surface, borderColor: colors.border }
          ]}
        >
          <View style={styles.kpiHeader}>
            <View style={[styles.kpiIcon, { backgroundColor: colors.redSoft }]}>
              <Text style={[styles.kpiIconText, { color: colors.redText }]}>
                ↘
              </Text>
            </View>
            <Text style={[styles.kpiLabel, { color: colors.textMuted }]}>
              Gastos mes
            </Text>
          </View>
          <Text style={[styles.kpiValue, { color: colors.redText }]}>
            {formatCentsToEUR(summary.monthly_expenses)}
          </Text>
          <Text style={[styles.kpiHint, { color: colors.textLight }]}>
            Sin traspasos internos
          </Text>
        </View>
      </View>

      {/* Cashflow Ratio Bar */}
      {totalFlow > 0 && (
        <View
          style={[
            styles.card,
            shadows.card,
            { backgroundColor: colors.surface, borderColor: colors.border }
          ]}
        >
          <View style={styles.sectionHeaderRow}>
            <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>
              Balance ingresos vs. gastos
            </Text>
            <Text style={[styles.cardMeta, { color: colors.emeraldText }]}>
              {incomeRatio}% ingresos
            </Text>
          </View>
          <View
            style={[
              styles.ratioTrack,
              { backgroundColor: colors.ratioExpenseTrack }
            ]}
          >
            <View
              style={[
                styles.ratioIncome,
                {
                  width: `${Math.max(4, Math.min(96, incomeRatio))}%`,
                  backgroundColor: colors.emerald
                }
              ]}
            />
          </View>
        </View>
      )}

      {/* Unread Alerts Banner */}
      {unreadAlerts.length > 0 && (
        <Pressable
          style={({ pressed }) => [
            styles.alertCallout,
            {
              backgroundColor: colors.amberSoft,
              borderColor: colors.amberBorder
            },
            pressed && styles.pressed
          ]}
          onPress={() => onNavigateTab("budgets")}
        >
          <View style={[styles.alertDot, { backgroundColor: colors.amber }]} />
          <View style={{ flex: 1 }}>
            <Text style={[styles.alertTitle, { color: colors.amberText }]}>
              {unreadAlerts.length}{" "}
              {unreadAlerts.length === 1
                ? "alerta sin leer"
                : "alertas sin leer"}
            </Text>
            <Text
              style={[styles.alertPreview, { color: colors.textSecondary }]}
              numberOfLines={1}
            >
              {unreadAlerts[0].message}
            </Text>
          </View>
          <Text style={[styles.linkText, { color: colors.primary }]}>
            Ver →
          </Text>
        </Pressable>
      )}

      {/* Spending by Category */}
      {spendingByCategory.length > 0 && (
        <View
          style={[
            styles.card,
            shadows.card,
            { backgroundColor: colors.surface, borderColor: colors.border }
          ]}
        >
          <View style={styles.sectionHeaderRow}>
            <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>
              Gasto por categoría
            </Text>
            <Pressable onPress={() => onNavigateTab("budgets")}>
              <Text style={[styles.linkText, { color: colors.primary }]}>
                Presupuestos
              </Text>
            </Pressable>
          </View>
          <View style={styles.categoryList}>
            {spendingByCategory.map((item, idx) => {
              const barColor =
                categoryColorMap.get(item.category_id) ||
                FALLBACK_BAR_COLORS[idx % FALLBACK_BAR_COLORS.length];
              const pct = Math.max(2, Math.min(100, Math.round(item.percentage)));
              return (
                <View key={item.category_id} style={styles.catRow}>
                  <View style={styles.catTopRow}>
                    <View style={styles.catLabelWrap}>
                      <View
                        style={[styles.catDot, { backgroundColor: barColor }]}
                      />
                      <Text
                        style={[styles.catName, { color: colors.textPrimary }]}
                        numberOfLines={1}
                      >
                        {item.category_name}
                      </Text>
                      <Text
                        style={[styles.catCount, { color: colors.textLight }]}
                      >
                        ({item.count})
                      </Text>
                    </View>
                    <Text
                      style={[styles.catAmount, { color: colors.textPrimary }]}
                    >
                      {formatCentsToEUR(Math.abs(item.total))}
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.catBarTrack,
                      { backgroundColor: colors.surfaceMuted }
                    ]}
                  >
                    <View
                      style={[
                        styles.catBarFill,
                        { width: `${pct}%`, backgroundColor: barColor }
                      ]}
                    />
                  </View>
                </View>
              );
            })}
          </View>
        </View>
      )}

      {/* Recent Transactions */}
      <View style={styles.sectionHeaderStandalone}>
        <Text style={[styles.sectionHeading, { color: colors.textPrimary }]}>
          Últimos movimientos
        </Text>
        {recentTxs.length > 0 && (
          <Pressable onPress={() => onNavigateTab("transactions")}>
            <Text style={[styles.linkText, { color: colors.primary }]}>
              Ver todos
            </Text>
          </Pressable>
        )}
      </View>

      {recentTxs.length === 0 ? (
        <EmptyState
          icon="🏦"
          title="Sin movimientos todavía"
          subtitle="Conecta tu banco español o la cuenta Sandbox para importar y categorizar tus movimientos automáticamente con IA."
          actionLabel="Conectar cuenta Sandbox"
          onAction={onConnectBank}
        />
      ) : (
        <View
          style={[
            styles.txListCard,
            shadows.card,
            { backgroundColor: colors.surface, borderColor: colors.border }
          ]}
        >
          {recentTxs.map((tx, idx) => {
            const isIncome = tx.amount > 0;
            const catColor = tx.category?.color || colors.textLight;
            return (
              <Pressable
                key={tx.id}
                style={({ pressed }) => [
                  styles.txRow,
                  idx < recentTxs.length - 1 && {
                    borderBottomWidth: 1,
                    borderBottomColor: colors.borderSubtle
                  },
                  pressed && { backgroundColor: colors.surfaceMuted }
                ]}
                onPress={() => onSelectTransaction(tx)}
              >
                <View
                  style={[
                    styles.txAvatar,
                    { backgroundColor: `${catColor}22` }
                  ]}
                >
                  <View
                    style={[styles.txAvatarDot, { backgroundColor: catColor }]}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text
                    style={[styles.txDesc, { color: colors.textPrimary }]}
                    numberOfLines={1}
                  >
                    {tx.description}
                  </Text>
                  <Text style={[styles.txMeta, { color: colors.textMuted }]}>
                    {formatShortDate(tx.date)} ·{" "}
                    {tx.category?.name ?? "Sin categoría"}
                  </Text>
                </View>
                <Text
                  style={[
                    styles.txAmount,
                    {
                      color: isIncome ? colors.emeraldText : colors.textPrimary
                    }
                  ]}
                >
                  {isIncome ? "+" : ""}
                  {formatCentsToEUR(tx.amount, tx.currency)}
                </Text>
              </Pressable>
            );
          })}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 14,
    gap: 14
  },
  carouselSection: {
    gap: 10
  },
  carouselBleed: {
    marginHorizontal: -16
  },
  carouselContent: {
    paddingHorizontal: 16,
    gap: CARD_GAP,
    paddingVertical: 2
  },
  heroCard: {
    borderRadius: radius.xl,
    borderWidth: 1,
    overflow: "hidden"
  },
  heroAccentBar: {
    height: 4,
    width: "100%"
  },
  heroBody: {
    padding: 20,
    flex: 1,
    justifyContent: "space-between"
  },
  heroTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  },
  heroLabel: {
    fontSize: 13,
    fontWeight: "600"
  },
  accountsPill: {
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill
  },
  accountsPillText: {
    fontSize: 11,
    fontWeight: "700"
  },
  accountCardTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10
  },
  bankMiniAvatar: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center"
  },
  bankMiniText: {
    fontSize: 12,
    fontWeight: "800"
  },
  accountCardTitle: {
    fontSize: 14,
    fontWeight: "700"
  },
  accountCardIban: {
    fontSize: 11,
    marginTop: 1,
    fontVariant: ["tabular-nums"]
  },
  statusPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.pill
  },
  statusPillText: {
    fontSize: 10,
    fontWeight: "700"
  },
  heroBalance: {
    fontSize: 32,
    fontWeight: "800",
    letterSpacing: -0.8,
    marginTop: 10
  },
  savingsRow: {
    flexDirection: "row",
    marginTop: 10
  },
  savingsBadge: {
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill
  },
  savingsBadgeText: {
    fontSize: 12,
    fontWeight: "700"
  },
  heroActions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 16
  },
  heroPrimaryAction: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center"
  },
  heroPrimaryActionText: {
    fontSize: 13,
    fontWeight: "800"
  },
  heroSecondaryAction: {
    flex: 1,
    borderWidth: 1,
    paddingVertical: 11,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center"
  },
  heroSecondaryActionText: {
    fontSize: 13,
    fontWeight: "700"
  },
  dotsRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6
  },
  dot: {
    height: 6,
    borderRadius: radius.pill
  },
  pressed: {
    opacity: 0.8
  },
  kpiRow: {
    flexDirection: "row",
    gap: 12
  },
  kpiCard: {
    flex: 1,
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: 14
  },
  kpiHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 8
  },
  kpiIcon: {
    width: 26,
    height: 26,
    borderRadius: radius.sm,
    alignItems: "center",
    justifyContent: "center"
  },
  kpiIconText: {
    fontSize: 14,
    fontWeight: "800"
  },
  kpiLabel: {
    fontSize: 12,
    fontWeight: "600"
  },
  kpiValue: {
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: -0.3
  },
  kpiHint: {
    fontSize: 11,
    marginTop: 2
  },
  card: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: 16
  },
  sectionHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: "700"
  },
  cardMeta: {
    fontSize: 12,
    fontWeight: "700"
  },
  ratioTrack: {
    height: 10,
    borderRadius: radius.pill,
    overflow: "hidden"
  },
  ratioIncome: {
    height: "100%",
    borderRadius: radius.pill
  },
  alertCallout: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    paddingVertical: 12
  },
  alertDot: {
    width: 10,
    height: 10,
    borderRadius: radius.pill
  },
  alertTitle: {
    fontSize: 13,
    fontWeight: "700"
  },
  alertPreview: {
    fontSize: 12,
    marginTop: 2
  },
  linkText: {
    fontSize: 13,
    fontWeight: "700"
  },
  categoryList: {
    gap: 12
  },
  catRow: {
    gap: 6
  },
  catTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8
  },
  catLabelWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    flex: 1
  },
  catDot: {
    width: 9,
    height: 9,
    borderRadius: radius.pill
  },
  catName: {
    fontSize: 13,
    fontWeight: "600",
    flexShrink: 1
  },
  catCount: {
    fontSize: 12
  },
  catAmount: {
    fontSize: 13,
    fontWeight: "700"
  },
  catBarTrack: {
    height: 7,
    borderRadius: radius.pill,
    overflow: "hidden"
  },
  catBarFill: {
    height: "100%",
    borderRadius: radius.pill
  },
  sectionHeaderStandalone: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 4
  },
  sectionHeading: {
    fontSize: 16,
    fontWeight: "800"
  },
  txListCard: {
    borderRadius: radius.lg,
    borderWidth: 1,
    overflow: "hidden"
  },
  txRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 13,
    gap: 12
  },
  txAvatar: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center"
  },
  txAvatarDot: {
    width: 11,
    height: 11,
    borderRadius: radius.pill
  },
  txDesc: {
    fontSize: 14,
    fontWeight: "700"
  },
  txMeta: {
    fontSize: 12,
    marginTop: 2
  },
  txAmount: {
    fontSize: 14,
    fontWeight: "800"
  }
});
