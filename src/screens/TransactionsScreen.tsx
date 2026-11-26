import React, { useMemo, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View
} from "react-native";
import { EmptyState } from "../components/EmptyState";
import { formatShortDate, getInitials, radius, useTheme } from "../theme";
import { formatCentsToEUR, type BankAccount, type Transaction } from "../types";

type TxFilter = "all" | "expenses" | "income" | "transfers";

interface TransactionsScreenProps {
  transactions: Transaction[];
  accounts: BankAccount[];
  onSelectTransaction: (tx: Transaction) => void;
  onConnectBank: () => void;
}

const SOURCE_LABELS: Record<string, string> = {
  jev: "IA Jev",
  manual: "Manual",
  keyword: "Regla"
};

const FILTERS: { key: TxFilter; label: string }[] = [
  { key: "all", label: "Todos" },
  { key: "expenses", label: "Gastos" },
  { key: "income", label: "Ingresos" },
  { key: "transfers", label: "Traspasos" }
];

export function TransactionsScreen({
  transactions,
  accounts,
  onSelectTransaction,
  onConnectBank
}: TransactionsScreenProps) {
  const { colors, shadows } = useTheme();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<TxFilter>("all");
  const [selectedAccountId, setSelectedAccountId] = useState<string>("all");

  const accountNameMap = useMemo(
    () =>
      new Map(
        accounts.map((acc) => [
          acc.id,
          acc.display_name || acc.institution_name
        ])
      ),
    [accounts]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return transactions.filter((tx) => {
      if (selectedAccountId !== "all" && tx.account_id !== selectedAccountId) {
        return false;
      }
      if (filter === "expenses" && (tx.amount >= 0 || tx.is_internal_transfer)) {
        return false;
      }
      if (filter === "income" && (tx.amount <= 0 || tx.is_internal_transfer)) {
        return false;
      }
      if (filter === "transfers" && !tx.is_internal_transfer) {
        return false;
      }
      if (!q) return true;
      const inDesc = tx.description.toLowerCase().includes(q);
      const inCat = (tx.category?.name ?? "").toLowerCase().includes(q);
      const inAcc = (accountNameMap.get(tx.account_id) ?? "")
        .toLowerCase()
        .includes(q);
      return inDesc || inCat || inAcc;
    });
  }, [transactions, query, filter, selectedAccountId, accountNameMap]);

  const groupedByDate = useMemo(() => {
    const groups: { date: string; items: Transaction[] }[] = [];
    const indexMap = new Map<string, number>();
    for (const tx of filtered) {
      const dateKey = tx.date.slice(0, 10);
      const existingIdx = indexMap.get(dateKey);
      if (existingIdx !== undefined) {
        groups[existingIdx].items.push(tx);
      } else {
        indexMap.set(dateKey, groups.length);
        groups.push({ date: dateKey, items: [tx] });
      }
    }
    return groups;
  }, [filtered]);

  const showAccountTagOnRows =
    selectedAccountId === "all" && accounts.length > 1;

  return (
    <View style={styles.container}>
      {/* Search Bar */}
      <View
        style={[
          styles.searchBox,
          shadows.card,
          { backgroundColor: colors.surface, borderColor: colors.border }
        ]}
      >
        <Text style={[styles.searchIcon, { color: colors.textLight }]}>⌕</Text>
        <TextInput
          style={[styles.searchInput, { color: colors.textPrimary }]}
          placeholder="Buscar comercio, categoría o cuenta..."
          placeholderTextColor={colors.textLight}
          value={query}
          onChangeText={setQuery}
        />
        {query.length > 0 && (
          <Pressable onPress={() => setQuery("")} hitSlop={8}>
            <Text style={[styles.clearText, { color: colors.textMuted }]}>
              ✕
            </Text>
          </Pressable>
        )}
      </View>

      {/* Account Filter Row */}
      {accounts.length > 0 && (
        <ScrollView
          horizontal
          nestedScrollEnabled
          showsHorizontalScrollIndicator={false}
          style={styles.accountScrollBleed}
          contentContainerStyle={styles.accountScrollContent}
        >
          <Pressable
            style={[
              styles.accountChip,
              {
                backgroundColor:
                  selectedAccountId === "all"
                    ? colors.primarySoft
                    : colors.surface,
                borderColor:
                  selectedAccountId === "all"
                    ? colors.primary
                    : colors.border
              }
            ]}
            onPress={() => setSelectedAccountId("all")}
          >
            <Text
              style={[
                styles.accountChipText,
                {
                  color:
                    selectedAccountId === "all"
                      ? colors.primaryText
                      : colors.textSecondary
                }
              ]}
            >
              Todas las cuentas
            </Text>
          </Pressable>

          {accounts.map((acc) => {
            const active = selectedAccountId === acc.id;
            const label = acc.display_name || acc.institution_name;
            const last4 = acc.iban.replace(/\s+/g, "").slice(-4);
            return (
              <Pressable
                key={acc.id}
                style={[
                  styles.accountChip,
                  {
                    backgroundColor: active
                      ? colors.primarySoft
                      : colors.surface,
                    borderColor: active ? colors.primary : colors.border
                  }
                ]}
                onPress={() => setSelectedAccountId(acc.id)}
              >
                <View
                  style={[
                    styles.accountMiniBadge,
                    {
                      backgroundColor: active
                        ? colors.primary
                        : colors.surfaceMuted
                    }
                  ]}
                >
                  <Text
                    style={[
                      styles.accountMiniBadgeText,
                      {
                        color: active ? colors.onPrimary : colors.textSecondary
                      }
                    ]}
                  >
                    {getInitials(label)}
                  </Text>
                </View>
                <Text
                  style={[
                    styles.accountChipText,
                    {
                      color: active ? colors.primaryText : colors.textSecondary
                    }
                  ]}
                  numberOfLines={1}
                >
                  {label}
                  {last4 ? ` ·${last4}` : ""}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      )}

      {/* Type Filter Chips */}
      <View style={styles.filterRow}>
        {FILTERS.map((f) => {
          const active = filter === f.key;
          return (
            <Pressable
              key={f.key}
              style={[
                styles.filterChip,
                {
                  backgroundColor: active
                    ? colors.activePillBg
                    : colors.surface,
                  borderColor: active ? colors.activePillBg : colors.border
                }
              ]}
              onPress={() => setFilter(f.key)}
            >
              <Text
                style={[
                  styles.filterChipText,
                  {
                    color: active
                      ? colors.activePillText
                      : colors.textSecondary
                  }
                ]}
              >
                {f.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Text style={[styles.helperHint, { color: colors.textMuted }]}>
        {filtered.length}{" "}
        {filtered.length === 1 ? "movimiento" : "movimientos"} · Toca cualquiera
        para cambiar su categoría
      </Text>

      {transactions.length === 0 ? (
        <EmptyState
          icon="🧾"
          title="No hay movimientos importados"
          subtitle="Conecta tu cuenta bancaria para ver todos tus ingresos y gastos categorizados automáticamente."
          actionLabel="Conectar banco Sandbox"
          onAction={onConnectBank}
        />
      ) : groupedByDate.length === 0 ? (
        <EmptyState
          icon="🔍"
          title="Sin resultados"
          subtitle="No hay movimientos que coincidan con la cuenta, el filtro o la búsqueda seleccionados."
          actionLabel="Limpiar filtros"
          onAction={() => {
            setQuery("");
            setFilter("all");
            setSelectedAccountId("all");
          }}
        />
      ) : (
        <View style={styles.groupsWrap}>
          {groupedByDate.map((group) => (
            <View key={group.date} style={styles.groupBlock}>
              <Text style={[styles.groupDate, { color: colors.textMuted }]}>
                {formatShortDate(group.date)}
              </Text>
              <View
                style={[
                  styles.groupCard,
                  shadows.card,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border
                  }
                ]}
              >
                {group.items.map((tx, idx) => {
                  const isIncome = tx.amount > 0;
                  const catColor = tx.category?.color || colors.textLight;
                  const sourceLabel =
                    SOURCE_LABELS[tx.category_source ?? "jev"] ?? "IA Jev";
                  const accName = accountNameMap.get(tx.account_id);

                  return (
                    <Pressable
                      key={tx.id}
                      style={({ pressed }) => [
                        styles.txRow,
                        idx < group.items.length - 1 && {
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
                          style={[
                            styles.txAvatarDot,
                            { backgroundColor: catColor }
                          ]}
                        />
                      </View>

                      <View style={{ flex: 1 }}>
                        <Text
                          style={[styles.txDesc, { color: colors.textPrimary }]}
                          numberOfLines={1}
                        >
                          {tx.description}
                        </Text>
                        <View style={styles.tagsRow}>
                          <View
                            style={[
                              styles.catTag,
                              { backgroundColor: colors.surfaceMuted }
                            ]}
                          >
                            <Text
                              style={[
                                styles.catTagText,
                                { color: colors.textSecondary }
                              ]}
                              numberOfLines={1}
                            >
                              {tx.category?.name ?? "Sin categoría"}
                            </Text>
                          </View>
                          <View
                            style={[
                              styles.sourceTag,
                              { backgroundColor: colors.primarySoft }
                            ]}
                          >
                            <Text
                              style={[
                                styles.sourceTagText,
                                { color: colors.primaryText }
                              ]}
                            >
                              {sourceLabel}
                            </Text>
                          </View>
                          {showAccountTagOnRows && accName && (
                            <View
                              style={[
                                styles.catTag,
                                { backgroundColor: colors.surfaceMuted }
                              ]}
                            >
                              <Text
                                style={[
                                  styles.catTagText,
                                  { color: colors.textMuted }
                                ]}
                                numberOfLines={1}
                              >
                                {accName}
                              </Text>
                            </View>
                          )}
                          {tx.is_internal_transfer && (
                            <View
                              style={[
                                styles.transferTag,
                                { backgroundColor: colors.amberSoft }
                              ]}
                            >
                              <Text
                                style={[
                                  styles.transferTagText,
                                  { color: colors.amberText }
                                ]}
                              >
                                Traspaso
                              </Text>
                            </View>
                          )}
                        </View>
                      </View>

                      <View style={styles.amountCol}>
                        <Text
                          style={[
                            styles.txAmount,
                            {
                              color: isIncome
                                ? colors.emeraldText
                                : colors.textPrimary
                            }
                          ]}
                        >
                          {isIncome ? "+" : ""}
                          {formatCentsToEUR(tx.amount, tx.currency)}
                        </Text>
                        <Text
                          style={[styles.editHint, { color: colors.primary }]}
                        >
                          Categoría ▾
                        </Text>
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 14,
    gap: 12
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: 12,
    gap: 8
  },
  searchIcon: {
    fontSize: 18
  },
  searchInput: {
    flex: 1,
    paddingVertical: 11,
    fontSize: 14
  },
  clearText: {
    fontSize: 13,
    fontWeight: "700",
    padding: 4
  },
  accountScrollBleed: {
    marginHorizontal: -16
  },
  accountScrollContent: {
    paddingHorizontal: 16,
    gap: 8
  },
  accountChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radius.pill,
    borderWidth: 1,
    maxWidth: 220
  },
  accountMiniBadge: {
    width: 20,
    height: 20,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center"
  },
  accountMiniBadgeText: {
    fontSize: 9,
    fontWeight: "800"
  },
  accountChipText: {
    fontSize: 12,
    fontWeight: "700",
    flexShrink: 1
  },
  filterRow: {
    flexDirection: "row",
    gap: 8
  },
  filterChip: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: radius.pill,
    borderWidth: 1,
    alignItems: "center"
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: "700"
  },
  helperHint: {
    fontSize: 12,
    paddingHorizontal: 2
  },
  groupsWrap: {
    gap: 14
  },
  groupBlock: {
    gap: 6
  },
  groupDate: {
    fontSize: 12,
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: 0.4,
    paddingHorizontal: 4
  },
  groupCard: {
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
  tagsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 5,
    marginTop: 5
  },
  catTag: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6
  },
  catTagText: {
    fontSize: 11,
    fontWeight: "600"
  },
  sourceTag: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6
  },
  sourceTagText: {
    fontSize: 10,
    fontWeight: "700"
  },
  transferTag: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6
  },
  transferTagText: {
    fontSize: 10,
    fontWeight: "700"
  },
  amountCol: {
    alignItems: "flex-end"
  },
  txAmount: {
    fontSize: 14,
    fontWeight: "800"
  },
  editHint: {
    fontSize: 10,
    fontWeight: "600",
    marginTop: 3
  }
});
