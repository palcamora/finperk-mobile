import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { radius, useTheme } from "../theme";

interface EmptyStateProps {
  icon: string;
  title: string;
  subtitle: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  icon,
  title,
  subtitle,
  actionLabel,
  onAction
}: EmptyStateProps) {
  const { colors, shadows } = useTheme();

  return (
    <View
      style={[
        styles.card,
        shadows.card,
        { backgroundColor: colors.surface, borderColor: colors.border }
      ]}
    >
      <View
        style={[styles.iconCircle, { backgroundColor: colors.primarySoft }]}
      >
        <Text style={styles.icon}>{icon}</Text>
      </View>
      <Text style={[styles.title, { color: colors.textPrimary }]}>{title}</Text>
      <Text style={[styles.subtitle, { color: colors.textMuted }]}>
        {subtitle}
      </Text>
      {actionLabel && onAction && (
        <Pressable
          style={({ pressed }) => [
            styles.button,
            { backgroundColor: colors.primary },
            pressed && styles.buttonPressed
          ]}
          onPress={onAction}
        >
          <Text style={[styles.buttonText, { color: colors.onPrimary }]}>
            {actionLabel}
          </Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: 24,
    alignItems: "center",
    marginVertical: 8
  },
  iconCircle: {
    width: 52,
    height: 52,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12
  },
  icon: {
    fontSize: 22
  },
  title: {
    fontSize: 16,
    fontWeight: "700",
    textAlign: "center"
  },
  subtitle: {
    fontSize: 13,
    textAlign: "center",
    lineHeight: 19,
    marginTop: 6
  },
  button: {
    marginTop: 16,
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: radius.md
  },
  buttonPressed: {
    opacity: 0.85
  },
  buttonText: {
    fontSize: 13,
    fontWeight: "700"
  }
});
