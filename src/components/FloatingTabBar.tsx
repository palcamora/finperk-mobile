import React from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { radius, useTheme } from "../theme";

export type MobileTab = "dashboard" | "accounts" | "transactions" | "budgets";

interface FloatingTabBarProps {
  activeTab: MobileTab;
  unreadAlertsCount: number;
  onSelectTab: (tab: MobileTab) => void;
}

const TABS: { key: MobileTab; label: string }[] = [
  { key: "dashboard", label: "Inicio" },
  { key: "accounts", label: "Cuentas" },
  { key: "transactions", label: "Movs" },
  { key: "budgets", label: "Control" }
];

function TabGlyph({ tab, color }: { tab: MobileTab; color: string }) {
  if (tab === "dashboard") {
    return (
      <View style={iconStyles.gridWrap}>
        <View style={iconStyles.gridRow}>
          <View style={[iconStyles.gridCell, { borderColor: color }]} />
          <View style={[iconStyles.gridCell, { borderColor: color }]} />
        </View>
        <View style={iconStyles.gridRow}>
          <View style={[iconStyles.gridCell, { borderColor: color }]} />
          <View style={[iconStyles.gridCell, { borderColor: color }]} />
        </View>
      </View>
    );
  }

  if (tab === "accounts") {
    return (
      <View style={[iconStyles.cardBox, { borderColor: color }]}>
        <View style={[iconStyles.cardStripe, { backgroundColor: color }]} />
        <View style={[iconStyles.cardChip, { backgroundColor: color }]} />
      </View>
    );
  }

  if (tab === "transactions") {
    return (
      <View style={iconStyles.listWrap}>
        <View style={[iconStyles.listBarLong, { backgroundColor: color }]} />
        <View style={[iconStyles.listBarMed, { backgroundColor: color }]} />
        <View style={[iconStyles.listBarShort, { backgroundColor: color }]} />
      </View>
    );
  }

  return (
    <View style={[iconStyles.targetOuter, { borderColor: color }]}>
      <View style={[iconStyles.targetInner, { backgroundColor: color }]} />
    </View>
  );
}

export function FloatingTabBar({
  activeTab,
  unreadAlertsCount,
  onSelectTab
}: FloatingTabBarProps) {
  const { colors, shadows } = useTheme();

  return (
    <View style={styles.outerWrap} pointerEvents="box-none">
      <View
        style={[
          styles.dock,
          shadows.elevated,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border
          }
        ]}
      >
        {TABS.map((t) => {
          const active = activeTab === t.key;
          const tint = active ? colors.primaryText : colors.textMuted;
          const showBadge = t.key === "budgets" && unreadAlertsCount > 0;

          return (
            <Pressable
              key={t.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              style={({ pressed }) => [
                styles.tabItem,
                active && {
                  backgroundColor: colors.primarySoft,
                  borderColor: colors.primaryBorder,
                  borderWidth: 1
                },
                pressed && styles.pressed
              ]}
              onPress={() => onSelectTab(t.key)}
            >
              <View style={styles.iconContainer}>
                <TabGlyph tab={t.key} color={tint} />
                {showBadge && (
                  <View
                    style={[
                      styles.badge,
                      {
                        backgroundColor: colors.red,
                        borderColor: colors.surface
                      }
                    ]}
                  >
                    <Text
                      style={[styles.badgeText, { color: colors.onPrimary }]}
                    >
                      {unreadAlertsCount > 9 ? "9+" : unreadAlertsCount}
                    </Text>
                  </View>
                )}
              </View>
              <Text
                style={[
                  styles.label,
                  {
                    color: tint,
                    fontWeight: active ? "800" : "600"
                  }
                ]}
                numberOfLines={1}
              >
                {t.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const iconStyles = StyleSheet.create({
  gridWrap: {
    width: 18,
    height: 18,
    justifyContent: "space-between"
  },
  gridRow: {
    flexDirection: "row",
    justifyContent: "space-between"
  },
  gridCell: {
    width: 7.5,
    height: 7.5,
    borderRadius: 2.5,
    borderWidth: 1.8
  },
  cardBox: {
    width: 20,
    height: 15,
    borderRadius: 3.5,
    borderWidth: 1.8,
    overflow: "hidden",
    justifyContent: "space-between",
    paddingVertical: 2.5
  },
  cardStripe: {
    height: 2.2,
    width: "100%"
  },
  cardChip: {
    width: 5,
    height: 2.5,
    borderRadius: 1,
    marginLeft: 2.5
  },
  listWrap: {
    width: 18,
    height: 15,
    justifyContent: "space-between"
  },
  listBarLong: {
    height: 2.2,
    width: 18,
    borderRadius: 2
  },
  listBarMed: {
    height: 2.2,
    width: 13,
    borderRadius: 2
  },
  listBarShort: {
    height: 2.2,
    width: 9,
    borderRadius: 2
  },
  targetOuter: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center"
  },
  targetInner: {
    width: 6,
    height: 6,
    borderRadius: 3
  }
});

const styles = StyleSheet.create({
  outerWrap: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 16,
    paddingBottom: Platform.OS === "android" ? 28 : 14,
    paddingTop: 8
  },
  dock: {
    flexDirection: "row",
    alignItems: "center",
    padding: 6,
    borderRadius: 24,
    borderWidth: 1,
    gap: 6
  },
  tabItem: {
    flex: 1,
    minHeight: 54,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 7,
    paddingHorizontal: 4,
    gap: 5,
    borderWidth: 1,
    borderColor: "transparent"
  },
  pressed: {
    opacity: 0.78
  },
  iconContainer: {
    width: 24,
    height: 20,
    alignItems: "center",
    justifyContent: "center",
    position: "relative"
  },
  label: {
    fontSize: 11,
    letterSpacing: 0.1
  },
  badge: {
    position: "absolute",
    top: -6,
    right: -10,
    minWidth: 17,
    height: 17,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 3
  },
  badgeText: {
    fontSize: 9,
    fontWeight: "800"
  }
});
