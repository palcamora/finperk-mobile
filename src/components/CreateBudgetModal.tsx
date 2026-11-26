import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View
} from "react-native";
import { radius, useTheme } from "../theme";
import { eurosToCents, type Category } from "../types";

interface CreateBudgetModalProps {
  visible: boolean;
  categories: Category[];
  saving: boolean;
  onCreate: (categoryId: string, amountCents: number) => void;
  onClose: () => void;
}

const PRESET_EUROS = [150, 250, 350, 500];

export function CreateBudgetModal({
  visible,
  categories,
  saving,
  onCreate,
  onClose
}: CreateBudgetModalProps) {
  const { colors } = useTheme();
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("");
  const [amountInput, setAmountInput] = useState<string>("300");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (visible) {
      setError(null);
      if (!selectedCategoryId && categories.length > 0) {
        setSelectedCategoryId(categories[0].id);
      }
    }
  }, [visible, categories, selectedCategoryId]);

  function handleSubmit() {
    const normalized = amountInput.replace(",", ".").trim();
    const euros = Number.parseFloat(normalized);
    if (!selectedCategoryId) {
      setError("Selecciona una categoría.");
      return;
    }
    if (!Number.isFinite(euros) || euros <= 0) {
      setError("Introduce un importe mensual válido mayor que 0 €.");
      return;
    }
    setError(null);
    onCreate(selectedCategoryId, eurosToCents(euros));
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={[styles.backdrop, { backgroundColor: colors.overlay }]}
      >
        <Pressable style={styles.backdropDismiss} onPress={onClose} />
        <View
          style={[
            styles.sheet,
            { backgroundColor: colors.surface, borderColor: colors.border }
          ]}
        >
          <View style={[styles.handle, { backgroundColor: colors.border }]} />
          <View style={styles.headerRow}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.title, { color: colors.textPrimary }]}>
                Nuevo presupuesto mensual
              </Text>
              <Text style={[styles.subtitle, { color: colors.textMuted }]}>
                Recibirás alertas al alcanzar el 80% y el 100% del límite.
              </Text>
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

          {error && (
            <View
              style={[
                styles.errorBox,
                {
                  backgroundColor: colors.redSoft,
                  borderColor: colors.redBorder
                }
              ]}
            >
              <Text style={[styles.errorText, { color: colors.redText }]}>
                {error}
              </Text>
            </View>
          )}

          <Text style={[styles.label, { color: colors.textSecondary }]}>
            Límite mensual (€)
          </Text>
          <View
            style={[
              styles.amountInputWrap,
              { borderColor: colors.border, backgroundColor: colors.bg }
            ]}
          >
            <TextInput
              style={[styles.amountInput, { color: colors.textPrimary }]}
              keyboardType="decimal-pad"
              placeholder="350"
              placeholderTextColor={colors.textLight}
              value={amountInput}
              onChangeText={setAmountInput}
            />
            <Text style={[styles.euroSuffix, { color: colors.textMuted }]}>
              € / mes
            </Text>
          </View>

          <View style={styles.presetRow}>
            {PRESET_EUROS.map((val) => {
              const active = amountInput === String(val);
              return (
                <Pressable
                  key={val}
                  style={[
                    styles.presetChip,
                    {
                      backgroundColor: active
                        ? colors.primarySoft
                        : colors.surfaceMuted,
                      borderColor: active ? colors.primary : "transparent",
                      borderWidth: 1
                    }
                  ]}
                  onPress={() => setAmountInput(String(val))}
                >
                  <Text
                    style={[
                      styles.presetText,
                      {
                        color: active
                          ? colors.primaryText
                          : colors.textSecondary
                      }
                    ]}
                  >
                    {val} €
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text
            style={[
              styles.label,
              { marginTop: 16, color: colors.textSecondary }
            ]}
          >
            Categoría
          </Text>
          <ScrollView
            style={styles.catList}
            contentContainerStyle={styles.catGrid}
            showsVerticalScrollIndicator={false}
          >
            {categories.map((cat) => {
              const selected = selectedCategoryId === cat.id;
              return (
                <Pressable
                  key={cat.id}
                  style={[
                    styles.catChip,
                    {
                      borderColor: selected ? colors.primary : colors.border,
                      backgroundColor: selected
                        ? colors.primarySoft
                        : colors.surfaceElevated
                    }
                  ]}
                  onPress={() => setSelectedCategoryId(cat.id)}
                >
                  <View
                    style={[
                      styles.catDot,
                      { backgroundColor: cat.color || colors.primary }
                    ]}
                  />
                  <Text
                    style={[
                      styles.catChipText,
                      {
                        color: selected
                          ? colors.primaryText
                          : colors.textPrimary,
                        fontWeight: selected ? "700" : "600"
                      }
                    ]}
                  >
                    {cat.name}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          <Pressable
            style={({ pressed }) => [
              styles.submitBtn,
              { backgroundColor: colors.primary },
              (pressed || saving) && styles.submitBtnDisabled
            ]}
            disabled={saving}
            onPress={handleSubmit}
          >
            {saving ? (
              <ActivityIndicator color={colors.onPrimary} />
            ) : (
              <Text style={[styles.submitBtnText, { color: colors.onPrimary }]}>
                Crear presupuesto
              </Text>
            )}
          </Pressable>
        </View>
      </KeyboardAvoidingView>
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
    maxHeight: "82%"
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
  errorBox: {
    borderRadius: radius.sm,
    borderWidth: 1,
    padding: 10,
    marginBottom: 12
  },
  errorText: {
    fontSize: 13,
    fontWeight: "600"
  },
  label: {
    fontSize: 13,
    fontWeight: "700",
    marginBottom: 8
  },
  amountInputWrap: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.5,
    borderRadius: radius.md,
    paddingHorizontal: 14
  },
  amountInput: {
    flex: 1,
    fontSize: 24,
    fontWeight: "800",
    paddingVertical: 12
  },
  euroSuffix: {
    fontSize: 14,
    fontWeight: "700"
  },
  presetRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 10
  },
  presetChip: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: radius.sm,
    alignItems: "center"
  },
  presetText: {
    fontSize: 12,
    fontWeight: "700"
  },
  catList: {
    maxHeight: 190
  },
  catGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    paddingBottom: 8
  },
  catChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: radius.pill,
    borderWidth: 1
  },
  catDot: {
    width: 9,
    height: 9,
    borderRadius: radius.pill
  },
  catChipText: {
    fontSize: 13
  },
  submitBtn: {
    marginTop: 18,
    paddingVertical: 14,
    borderRadius: radius.md,
    alignItems: "center"
  },
  submitBtnDisabled: {
    opacity: 0.75
  },
  submitBtnText: {
    fontSize: 15,
    fontWeight: "700"
  }
});
