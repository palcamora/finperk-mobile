import React from "react";
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View
} from "react-native";
import { radius, useTheme } from "../theme";
import { formatCentsToEUR, type Category, type Transaction } from "../types";

interface CategoryPickerModalProps {
  transaction: Transaction | null;
  categories: Category[];
  saving: boolean;
  onSelect: (categoryId: string) => void;
  onClose: () => void;
}

export function CategoryPickerModal({
  transaction,
  categories,
  saving,
  onSelect,
  onClose
}: CategoryPickerModalProps) {
  const { colors } = useTheme();

  return (
    <Modal
      visible={transaction !== null}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={[styles.backdrop, { backgroundColor: colors.overlay }]}>
        <Pressable style={styles.backdropDismiss} onPress={onClose} />
        <View
          style={[
            styles.sheet,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border
            }
          ]}
        >
          <View style={[styles.handle, { backgroundColor: colors.border }]} />
          <View style={styles.headerRow}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.title, { color: colors.textPrimary }]}>
                Cambiar categoría
              </Text>
              {transaction && (
                <Text
                  style={[styles.subtitle, { color: colors.textMuted }]}
                  numberOfLines={1}
                >
                  {transaction.description} ·{" "}
                  {formatCentsToEUR(transaction.amount, transaction.currency)}
                </Text>
              )}
            </View>
            <Pressable
              onPress={onClose}
              hitSlop={10}
              style={[
                styles.closeBtn,
                { backgroundColor: colors.surfaceMuted }
              ]}
            >
              <Text
                style={[styles.closeText, { color: colors.textSecondary }]}
              >
                ✕
              </Text>
            </Pressable>
          </View>

          {saving ? (
            <View style={styles.loadingBox}>
              <ActivityIndicator color={colors.primary} size="large" />
              <Text style={[styles.loadingText, { color: colors.textMuted }]}>
                Guardando categoría y aprendiendo regla...
              </Text>
            </View>
          ) : (
            <ScrollView
              style={styles.list}
              contentContainerStyle={styles.listContent}
              showsVerticalScrollIndicator={false}
            >
              {categories.map((cat) => {
                const isSelected = transaction?.category?.id === cat.id;
                const dotColor = cat.color || colors.primary;
                return (
                  <Pressable
                    key={cat.id}
                    style={({ pressed }) => [
                      styles.optionRow,
                      {
                        borderColor: isSelected
                          ? colors.primary
                          : colors.border,
                        backgroundColor: isSelected
                          ? colors.primarySoft
                          : colors.surfaceElevated
                      },
                      pressed && styles.optionRowPressed
                    ]}
                    onPress={() => onSelect(cat.id)}
                  >
                    <View
                      style={[styles.colorDot, { backgroundColor: dotColor }]}
                    />
                    <Text
                      style={[
                        styles.optionName,
                        {
                          color: isSelected
                            ? colors.primaryText
                            : colors.textPrimary,
                          fontWeight: isSelected ? "700" : "600"
                        }
                      ]}
                    >
                      {cat.name}
                    </Text>
                    {isSelected && (
                      <View
                        style={[
                          styles.checkPill,
                          { backgroundColor: colors.primary }
                        ]}
                      >
                        <Text
                          style={[
                            styles.checkText,
                            { color: colors.onPrimary }
                          ]}
                        >
                          Actual
                        </Text>
                      </View>
                    )}
                  </Pressable>
                );
              })}
            </ScrollView>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: "flex-end"
  },
  backdropDismiss: {
    flex: 1
  },
  sheet: {
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    borderTopWidth: 1,
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 28,
    maxHeight: "75%"
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: radius.pill,
    alignSelf: "center",
    marginBottom: 14
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    marginBottom: 14
  },
  title: {
    fontSize: 18,
    fontWeight: "800"
  },
  subtitle: {
    fontSize: 13,
    marginTop: 3
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center"
  },
  closeText: {
    fontSize: 14,
    fontWeight: "700"
  },
  loadingBox: {
    paddingVertical: 36,
    alignItems: "center",
    gap: 12
  },
  loadingText: {
    fontSize: 13,
    fontWeight: "500"
  },
  list: {
    maxHeight: 380
  },
  listContent: {
    gap: 8,
    paddingBottom: 8
  },
  optionRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 13,
    borderRadius: radius.md,
    borderWidth: 1,
    gap: 12
  },
  optionRowPressed: {
    opacity: 0.75
  },
  colorDot: {
    width: 12,
    height: 12,
    borderRadius: radius.pill
  },
  optionName: {
    flex: 1,
    fontSize: 14
  },
  checkPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.pill
  },
  checkText: {
    fontSize: 11,
    fontWeight: "700"
  }
});
