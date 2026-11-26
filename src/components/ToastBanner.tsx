import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { radius, useTheme } from "../theme";

export type ToastType = "success" | "error" | "info";

export interface ToastMessage {
  type: ToastType;
  text: string;
}

interface ToastBannerProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export function ToastBanner({ toast, onDismiss }: ToastBannerProps) {
  const { colors, shadows } = useTheme();
  if (!toast) return null;

  const toneMap: Record<
    ToastType,
    { bg: string; border: string; text: string; badge: string; icon: string }
  > = {
    success: {
      bg: colors.emeraldSoft,
      border: colors.emeraldBorder,
      text: colors.emeraldText,
      badge: colors.emerald,
      icon: "✓"
    },
    error: {
      bg: colors.redSoft,
      border: colors.redBorder,
      text: colors.redText,
      badge: colors.red,
      icon: "!"
    },
    info: {
      bg: colors.primarySoft,
      border: colors.primaryBorder,
      text: colors.primaryText,
      badge: colors.primary,
      icon: "i"
    }
  };

  const tone = toneMap[toast.type];

  return (
    <View
      style={[
        styles.container,
        shadows.card,
        { backgroundColor: tone.bg, borderColor: tone.border }
      ]}
    >
      <View style={[styles.iconBadge, { backgroundColor: tone.badge }]}>
        <Text style={[styles.iconText, { color: colors.onPrimary }]}>
          {tone.icon}
        </Text>
      </View>
      <Text style={[styles.text, { color: tone.text }]} numberOfLines={3}>
        {toast.text}
      </Text>
      <Pressable
        onPress={onDismiss}
        hitSlop={10}
        style={styles.closeBtn}
        accessibilityLabel="Cerrar aviso"
      >
        <Text style={[styles.closeText, { color: tone.text }]}>✕</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 16,
    marginTop: 10,
    marginBottom: 4,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: radius.md,
    borderWidth: 1,
    gap: 10
  },
  iconBadge: {
    width: 22,
    height: 22,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center"
  },
  iconText: {
    fontSize: 12,
    fontWeight: "800"
  },
  text: {
    flex: 1,
    fontSize: 13,
    fontWeight: "600",
    lineHeight: 18
  },
  closeBtn: {
    padding: 4
  },
  closeText: {
    fontSize: 13,
    fontWeight: "700"
  }
});
