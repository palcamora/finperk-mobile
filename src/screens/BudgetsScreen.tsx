import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { EmptyState } from "../components/EmptyState";
import { radius, useTheme } from "../theme";
import {
  formatCentsToEUR,
  type Alert,
  type Budget,
  type BudgetProgress,
  type Category
} from "../types";

interface BudgetsScreenProps {
  budgets: Budget[];
  progressMap: Record<string, BudgetProgress>;
  categories: Category[];
  alerts: Alert[];
  onOpenCreateBudget: () => void;
  onMarkAlertRead: (alertId: string) => void;
}

export function BudgetsScreen({
  budgets,
  progressMap,
  categories,
  alerts,
  onOpenCreateBudget,
  onMarkAlertRead
}: BudgetsScreenProps) {
  const { colors, shadows } = useTheme();
  const categoryColorMap = new Map(categories.map((c) => [c.id, c.color]));
  const unreadCount = alerts.filter((a) => !a.is_read).length;

  const alertTypeMeta: Record<
    Alert["type"],
    { label: string; color: string; bg: string }
  > = {
    budget_exceeded: {
      label: "Límite superado",
      color: colors.redText,
      bg: colors.redSoft
    },
    budget_threshold: {
      label: "Aviso 80%",
      color: colors.amberText,
      bg: colors.amberSoft
    },
    unusual_spending: {
      label: "Gasto inusual",
      color: colors.amberText,
      bg: colors.amberSoft
    },
    account_consent_expiring: {
      label: "PSD2 próximo a vencer",
      color: colors.primaryText,
      bg: colors.primarySoft
    },
    account_expired: {
      label: "Cuenta caducada",
      color: colors.redText,
      bg: colors.redSoft
    }
  };

  return (
    <View style={styles.container}>
      {/* Budgets Section Header */}
      <View style={styles.sectionHeader}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            Presupuestos mensuales
          </Text>
          <Text style={[styles.sectionSub, { color: colors.textMuted }]}>
            Controla tu gasto por categoría con avisos automáticos
          </Text>
        </View>
        <Pressable
          style={({ pressed }) => [
            styles.addBtn,
            { backgroundColor: colors.primary },
            pressed && styles.pressed
          ]}
          onPress={onOpenCreateBudget}
        >
          <Text style={[styles.addBtnText, { color: colors.onPrimary }]}>
            + Nuevo
          </Text>
        </Pressable>
      </View>

      {budgets.length === 0 ? (
        <EmptyState
          icon="🎯"
          title="Sin presupuestos configurados"
          subtitle="Define un límite mensual por categoría para recibir alertas al 80% y 100% de consumo."
          actionLabel="Crear primer presupuesto"
          onAction={onOpenCreateBudget}
        />
      ) : (
        <View style={styles.list}>
          {budgets.map((b) => {
            const prog = progressMap[b.id];
            const spent = prog?.spent ?? 0;
            const limit = prog?.limit ?? b.amount;
            const remaining = prog?.remaining ?? Math.max(0, limit - spent);
            const pct = prog
              ? Math.round(prog.percentage)
              : limit > 0
                ? Math.round((spent / limit) * 100)
                : 0;
            const barWidth = Math.max(0, Math.min(100, pct));

            const isExceeded = prog?.status === "exceeded" || pct >= 100;
            const isWarning = !isExceeded && (prog?.status === "warning" || pct >= 80);

            const statusBarColor = isExceeded
              ? colors.red
              : isWarning
                ? colors.amber
                : colors.emerald;
            const statusTextColor = isExceeded
              ? colors.redText
              : isWarning
                ? colors.amberText
                : colors.emeraldText;
            const statusSoftBg = isExceeded
              ? colors.redSoft
              : isWarning
                ? colors.amberSoft
                : colors.emeraldSoft;

            const dotColor =
              categoryColorMap.get(b.category_id) || colors.primary;

            return (
              <View
                key={b.id}
                style={[
                  styles.budgetCard,
                  shadows.card,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border
                  }
                ]}
              >
                <View style={styles.budgetTop}>
                  <View style={styles.catWrap}>
                    <View
                      style={[styles.catDot, { backgroundColor: dotColor }]}
                    />
                    <Text
                      style={[
                        styles.budgetName,
                        { color: colors.textPrimary }
                      ]}
                    >
                      {b.category_name}
                    </Text>
                  </View>
                  <View
                    style={[styles.pctBadge, { backgroundColor: statusSoftBg }]}
                  >
                    <Text style={[styles.pctText, { color: statusTextColor }]}>
                      {pct}%
                    </Text>
                  </View>
                </View>

                <View
                  style={[
                    styles.progressTrack,
                    { backgroundColor: colors.surfaceMuted }
                  ]}
                >
                  <View
                    style={[
                      styles.progressFill,
                      {
                        width: `${barWidth}%`,
                        backgroundColor: statusBarColor
                      }
                    ]}
                  />
                </View>

                <View style={styles.budgetFooter}>
                  <Text style={[styles.spentText, { color: colors.textMuted }]}>
                    Gastado:{" "}
                    <Text
                      style={[styles.spentBold, { color: colors.textPrimary }]}
                    >
                      {formatCentsToEUR(spent)}
                    </Text>{" "}
                    de {formatCentsToEUR(limit)}
                  </Text>
                  <Text
                    style={[
                      styles.remainingText,
                      {
                        color:
                          remaining >= 0
                            ? colors.textSecondary
                            : colors.redText
                      }
                    ]}
                  >
                    {remaining >= 0
                      ? `Quedan ${formatCentsToEUR(remaining)}`
                      : `Excedido ${formatCentsToEUR(Math.abs(remaining))}`}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>
      )}

      {/* Alerts Section */}
      <View style={[styles.sectionHeader, { marginTop: 10 }]}>
        <View>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            Alertas {unreadCount > 0 ? `(${unreadCount} nuevas)` : ""}
          </Text>
          <Text style={[styles.sectionSub, { color: colors.textMuted }]}>
            Toca una alerta sin leer para marcarla como leída
          </Text>
        </View>
      </View>

      {alerts.length === 0 ? (
        <EmptyState
          icon="🔔"
          title="Todo bajo control"
          subtitle="Aquí aparecerán los avisos de presupuestos y recordatorios de renovación bancaria PSD2."
        />
      ) : (
        <View style={styles.list}>
          {alerts.map((a) => {
            const meta = alertTypeMeta[a.type] ?? {
              label: "Aviso",
              color: colors.primaryText,
              bg: colors.primarySoft
            };

            return (
              <Pressable
                key={a.id}
                style={({ pressed }) => [
                  styles.alertCard,
                  shadows.card,
                  {
                    backgroundColor: a.is_read
                      ? colors.surface
                      : colors.surfaceElevated,
                    borderColor: a.is_read
                      ? colors.border
                      : colors.primaryBorder
                  },
                  pressed && styles.pressed
                ]}
                onPress={() => {
                  if (!a.is_read) onMarkAlertRead(a.id);
                }}
              >
                <View style={styles.alertTopRow}>
                  <View
                    style={[
                      styles.alertTypeBadge,
                      { backgroundColor: meta.bg }
                    ]}
                  >
                    <Text
                      style={[styles.alertTypeText, { color: meta.color }]}
                    >
                      {meta.label}
                    </Text>
                  </View>
                  <View style={styles.alertMetaRight}>
                    <Text
                      style={[styles.alertPeriod, { color: colors.textLight }]}
                    >
                      {a.period}
                    </Text>
                    {!a.is_read && (
                      <View
                        style={[
                          styles.unreadDot,
                          { backgroundColor: colors.primary }
                        ]}
                      />
                    )}
                  </View>
                </View>
                <Text
                  style={[
                    styles.alertMessage,
                    {
                      color: a.is_read ? colors.textMuted : colors.textPrimary,
                      fontWeight: a.is_read ? "400" : "600"
                    }
                  ]}
                >
                  {a.message}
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
    gap: 12
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "800"
  },
  sectionSub: {
    fontSize: 12,
    marginTop: 2
  },
  addBtn: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: radius.md
  },
  addBtnText: {
    fontSize: 13,
    fontWeight: "700"
  },
  pressed: {
    opacity: 0.8
  },
  list: {
    gap: 10
  },
  budgetCard: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: 16,
    gap: 10
  },
  budgetTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  },
  catWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8
  },
  catDot: {
    width: 10,
    height: 10,
    borderRadius: radius.pill
  },
  budgetName: {
    fontSize: 15,
    fontWeight: "700"
  },
  pctBadge: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: radius.pill
  },
  pctText: {
    fontSize: 12,
    fontWeight: "800"
  },
  progressTrack: {
    height: 9,
    borderRadius: radius.pill,
    overflow: "hidden"
  },
  progressFill: {
    height: "100%",
    borderRadius: radius.pill
  },
  budgetFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8
  },
  spentText: {
    fontSize: 12
  },
  spentBold: {
    fontWeight: "700"
  },
  remainingText: {
    fontSize: 12,
    fontWeight: "700"
  },
  alertCard: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: 14,
    gap: 8
  },
  alertTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  },
  alertTypeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6
  },
  alertTypeText: {
    fontSize: 11,
    fontWeight: "700"
  },
  alertMetaRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6
  },
  alertPeriod: {
    fontSize: 11,
    fontWeight: "600"
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: radius.pill
  },
  alertMessage: {
    fontSize: 13,
    lineHeight: 19
  }
});
