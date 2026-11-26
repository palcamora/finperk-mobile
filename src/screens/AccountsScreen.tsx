import React from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View
} from "react-native";
import { EmptyState } from "../components/EmptyState";
import {
  getDaysUntil,
  getInitials,
  maskIban,
  radius,
  useTheme
} from "../theme";
import { formatCentsToEUR, type BankAccount } from "../types";

interface AccountsScreenProps {
  accounts: BankAccount[];
  connecting: boolean;
  syncingAccountId: string | null;
  reconnectingAccountId: string | null;
  onConnectBank: () => void;
  onSyncAccount: (accountId: string) => void;
  onReconnectAccount: (accountId: string) => void;
}

export function AccountsScreen({
  accounts,
  connecting,
  syncingAccountId,
  reconnectingAccountId,
  onConnectBank,
  onSyncAccount,
  onReconnectAccount
}: AccountsScreenProps) {
  const { colors, shadows } = useTheme();
  const totalBalance = accounts.reduce((sum, acc) => sum + acc.balance, 0);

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
      {/* Summary Header Card */}
      <View
        style={[
          styles.summaryCard,
          shadows.card,
          { backgroundColor: colors.surface, borderColor: colors.border }
        ]}
      >
        <View>
          <Text style={[styles.summaryLabel, { color: colors.textMuted }]}>
            Patrimonio conectado
          </Text>
          <Text style={[styles.summaryAmount, { color: colors.textPrimary }]}>
            {formatCentsToEUR(totalBalance)}
          </Text>
          <Text style={[styles.summarySub, { color: colors.textLight }]}>
            {accounts.length}{" "}
            {accounts.length === 1
              ? "cuenta bancaria vinculada"
              : "cuentas bancarias vinculadas"}
          </Text>
        </View>
        <Pressable
          style={({ pressed }) => [
            styles.connectBtn,
            { backgroundColor: colors.primary },
            (pressed || connecting) && styles.disabled
          ]}
          disabled={connecting}
          onPress={onConnectBank}
        >
          {connecting ? (
            <ActivityIndicator color={colors.onPrimary} size="small" />
          ) : (
            <Text style={[styles.connectBtnText, { color: colors.onPrimary }]}>
              + Conectar
            </Text>
          )}
        </Pressable>
      </View>

      <Text style={[styles.psd2Hint, { color: colors.textMuted }]}>
        Conexión segura vía GoCardless PSD2 · Renovación de consentimiento cada
        90 días preservando tu historial.
      </Text>

      {accounts.length === 0 ? (
        <EmptyState
          icon="💳"
          title="Conecta tu primera cuenta"
          subtitle="Vincula una cuenta bancaria española o prueba al instante con la cuenta Sandbox de demostración."
          actionLabel={connecting ? "Conectando..." : "Conectar banco Sandbox"}
          onAction={onConnectBank}
        />
      ) : (
        <View style={styles.list}>
          {accounts.map((acc) => {
            const status = statusMeta[acc.status] ?? statusMeta.enabled;
            const daysLeft = getDaysUntil(acc.access_expires_at);
            const expiringSoon = daysLeft !== null && daysLeft <= 15;
            const isSyncing = syncingAccountId === acc.id;
            const isReconnecting = reconnectingAccountId === acc.id;

            return (
              <View
                key={acc.id}
                style={[
                  styles.accountCard,
                  shadows.card,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border
                  }
                ]}
              >
                <View style={styles.accountTop}>
                  <View
                    style={[
                      styles.bankAvatar,
                      {
                        backgroundColor: colors.primarySoft,
                        borderColor: colors.primaryBorder
                      }
                    ]}
                  >
                    <Text
                      style={[
                        styles.bankAvatarText,
                        { color: colors.primaryText }
                      ]}
                    >
                      {getInitials(acc.institution_name || acc.display_name)}
                    </Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text
                      style={[
                        styles.accountName,
                        { color: colors.textPrimary }
                      ]}
                      numberOfLines={1}
                    >
                      {acc.display_name || acc.institution_name}
                    </Text>
                    <Text
                      style={[styles.accountIban, { color: colors.textMuted }]}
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
                    <Text style={[styles.statusText, { color: status.text }]}>
                      {status.label}
                    </Text>
                  </View>
                </View>

                <View
                  style={[
                    styles.balanceRow,
                    { borderTopColor: colors.borderSubtle }
                  ]}
                >
                  <View>
                    <Text
                      style={[styles.balanceLabel, { color: colors.textLight }]}
                    >
                      Saldo disponible
                    </Text>
                    <Text
                      style={[
                        styles.balanceValue,
                        { color: colors.textPrimary }
                      ]}
                    >
                      {formatCentsToEUR(acc.balance, acc.currency)}
                    </Text>
                  </View>
                  {daysLeft !== null && (
                    <View
                      style={[
                        styles.consentBadge,
                        {
                          backgroundColor: expiringSoon
                            ? colors.amberSoft
                            : colors.surfaceMuted
                        }
                      ]}
                    >
                      <Text
                        style={[
                          styles.consentText,
                          {
                            color: expiringSoon
                              ? colors.amberText
                              : colors.textSecondary
                          }
                        ]}
                      >
                        {daysLeft > 0
                          ? `PSD2 · ${daysLeft}d`
                          : "PSD2 caducado"}
                      </Text>
                    </View>
                  )}
                </View>

                <View style={styles.actionRow}>
                  <Pressable
                    style={({ pressed }) => [
                      styles.syncBtn,
                      {
                        backgroundColor: colors.primarySoft,
                        borderColor: colors.primaryBorder
                      },
                      (pressed || isSyncing) && styles.disabled
                    ]}
                    disabled={isSyncing}
                    onPress={() => onSyncAccount(acc.id)}
                  >
                    {isSyncing ? (
                      <ActivityIndicator color={colors.primary} size="small" />
                    ) : (
                      <Text
                        style={[
                          styles.syncBtnText,
                          { color: colors.primaryText }
                        ]}
                      >
                        ↻ Sincronizar
                      </Text>
                    )}
                  </Pressable>

                  <Pressable
                    style={({ pressed }) => [
                      styles.reconnectBtn,
                      {
                        backgroundColor: expiringSoon
                          ? colors.amberSoft
                          : colors.surfaceElevated,
                        borderColor: expiringSoon
                          ? colors.amberBorder
                          : colors.border
                      },
                      (pressed || isReconnecting) && styles.disabled
                    ]}
                    disabled={isReconnecting}
                    onPress={() => onReconnectAccount(acc.id)}
                  >
                    {isReconnecting ? (
                      <ActivityIndicator
                        color={colors.textPrimary}
                        size="small"
                      />
                    ) : (
                      <Text
                        style={[
                          styles.reconnectBtnText,
                          {
                            color: expiringSoon
                              ? colors.amberText
                              : colors.textPrimary
                          }
                        ]}
                      >
                        Renovar 90 días
                      </Text>
                    )}
                  </Pressable>
                </View>
              </View>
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
  summaryCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: 16
  },
  summaryLabel: {
    fontSize: 12,
    fontWeight: "600"
  },
  summaryAmount: {
    fontSize: 24,
    fontWeight: "800",
    marginTop: 2
  },
  summarySub: {
    fontSize: 12,
    marginTop: 2
  },
  connectBtn: {
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: radius.md,
    minWidth: 108,
    alignItems: "center"
  },
  connectBtnText: {
    fontSize: 13,
    fontWeight: "700"
  },
  psd2Hint: {
    fontSize: 12,
    lineHeight: 17,
    paddingHorizontal: 4
  },
  list: {
    gap: 12
  },
  accountCard: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: 16,
    gap: 14
  },
  accountTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12
  },
  bankAvatar: {
    width: 42,
    height: 42,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center"
  },
  bankAvatarText: {
    fontSize: 14,
    fontWeight: "800"
  },
  accountName: {
    fontSize: 15,
    fontWeight: "700"
  },
  accountIban: {
    fontSize: 12,
    marginTop: 2,
    fontVariant: ["tabular-nums"]
  },
  statusPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill
  },
  statusText: {
    fontSize: 11,
    fontWeight: "700"
  },
  balanceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    paddingTop: 10,
    borderTopWidth: 1
  },
  balanceLabel: {
    fontSize: 11,
    fontWeight: "600"
  },
  balanceValue: {
    fontSize: 22,
    fontWeight: "800",
    marginTop: 2
  },
  consentBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.sm
  },
  consentText: {
    fontSize: 11,
    fontWeight: "700"
  },
  actionRow: {
    flexDirection: "row",
    gap: 10
  },
  syncBtn: {
    flex: 1,
    borderWidth: 1,
    paddingVertical: 10,
    borderRadius: radius.md,
    alignItems: "center"
  },
  syncBtnText: {
    fontSize: 13,
    fontWeight: "700"
  },
  reconnectBtn: {
    flex: 1,
    borderWidth: 1,
    paddingVertical: 10,
    borderRadius: radius.md,
    alignItems: "center"
  },
  reconnectBtnText: {
    fontSize: 13,
    fontWeight: "700"
  },
  disabled: {
    opacity: 0.65
  }
});
