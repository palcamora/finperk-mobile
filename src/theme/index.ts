import React, { createContext, useContext, useMemo, useState } from "react";
import {
  Platform,
  StatusBar,
  useColorScheme,
  type ViewStyle
} from "react-native";

export type ThemeMode = "light" | "dark";

export interface ThemePalette {
  mode: ThemeMode;
  bg: string;
  surface: string;
  surfaceElevated: string;
  surfaceMuted: string;
  overlay: string;

  // Brand & Primary
  primary: string;
  primaryText: string;
  primarySoft: string;
  primaryBorder: string;
  accent: string;
  accentBg: string;
  accentText: string;

  // Semantic
  emerald: string;
  emeraldText: string;
  emeraldSoft: string;
  emeraldBorder: string;
  amber: string;
  amberText: string;
  amberSoft: string;
  amberBorder: string;
  red: string;
  redText: string;
  redSoft: string;
  redBorder: string;

  // Text
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  textLight: string;
  onPrimary: string;

  // Borders & Controls
  border: string;
  borderSubtle: string;
  activePillBg: string;
  activePillText: string;
  heroBg: string;
  heroBorder: string;
  ratioExpenseTrack: string;
}

export const lightPalette: ThemePalette = {
  mode: "light",
  bg: "#F5F7FB",
  surface: "#FFFFFF",
  surfaceElevated: "#FFFFFF",
  surfaceMuted: "#EEF2F7",
  overlay: "rgba(15, 23, 42, 0.45)",

  primary: "#2563EB",
  primaryText: "#1D4ED8",
  primarySoft: "#EFF6FF",
  primaryBorder: "#BFDBFE",
  accent: "#10B981",
  accentBg: "#ECFDF5",
  accentText: "#047857",

  emerald: "#10B981",
  emeraldText: "#047857",
  emeraldSoft: "#ECFDF5",
  emeraldBorder: "#A7F3D0",
  amber: "#F59E0B",
  amberText: "#B45309",
  amberSoft: "#FFFBEB",
  amberBorder: "#FDE68A",
  red: "#EF4444",
  redText: "#B91C1C",
  redSoft: "#FEF2F2",
  redBorder: "#FECACA",

  textPrimary: "#0F172A",
  textSecondary: "#334155",
  textMuted: "#64748B",
  textLight: "#94A3B8",
  onPrimary: "#FFFFFF",

  border: "#E2E8F0",
  borderSubtle: "#F1F5F9",
  activePillBg: "#2563EB",
  activePillText: "#FFFFFF",
  heroBg: "#FFFFFF",
  heroBorder: "#DBEAFE",
  ratioExpenseTrack: "#FEE2E2"
};

export const darkPalette: ThemePalette = {
  mode: "dark",
  bg: "#090E1A",
  surface: "#121A2C",
  surfaceElevated: "#182238",
  surfaceMuted: "#1E293B",
  overlay: "rgba(2, 6, 23, 0.72)",

  primary: "#3B82F6",
  primaryText: "#93C5FD",
  primarySoft: "rgba(59, 130, 246, 0.16)",
  primaryBorder: "rgba(59, 130, 246, 0.38)",
  accent: "#10B981",
  accentBg: "rgba(16, 185, 129, 0.16)",
  accentText: "#34D399",

  emerald: "#10B981",
  emeraldText: "#34D399",
  emeraldSoft: "rgba(16, 185, 129, 0.16)",
  emeraldBorder: "rgba(16, 185, 129, 0.35)",
  amber: "#F59E0B",
  amberText: "#FBBF24",
  amberSoft: "rgba(245, 158, 11, 0.16)",
  amberBorder: "rgba(245, 158, 11, 0.35)",
  red: "#EF4444",
  redText: "#FCA5A5",
  redSoft: "rgba(239, 68, 68, 0.16)",
  redBorder: "rgba(239, 68, 68, 0.35)",

  textPrimary: "#F8FAFC",
  textSecondary: "#CBD5E1",
  textMuted: "#94A3B8",
  textLight: "#64748B",
  onPrimary: "#FFFFFF",

  border: "#22304A",
  borderSubtle: "#1A2438",
  activePillBg: "#3B82F6",
  activePillText: "#FFFFFF",
  heroBg: "#121A2C",
  heroBorder: "#263859",
  ratioExpenseTrack: "rgba(239, 68, 68, 0.25)"
};

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  pill: 999
} as const;

export function getShadows(mode: ThemeMode): Record<"card" | "elevated" | "tabBar", ViewStyle> {
  const isDark = mode === "dark";
  return {
    card: Platform.select<ViewStyle>({
      ios: {
        shadowColor: "#020617",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: isDark ? 0.3 : 0.05,
        shadowRadius: isDark ? 10 : 8
      },
      android: {
        elevation: isDark ? 3 : 2
      },
      default: {}
    }) as ViewStyle,
    elevated: Platform.select<ViewStyle>({
      ios: {
        shadowColor: "#020617",
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: isDark ? 0.4 : 0.08,
        shadowRadius: 16
      },
      android: {
        elevation: isDark ? 6 : 4
      },
      default: {}
    }) as ViewStyle,
    tabBar: Platform.select<ViewStyle>({
      ios: {
        shadowColor: "#020617",
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: isDark ? 0.35 : 0.06,
        shadowRadius: 12
      },
      android: {
        elevation: 8
      },
      default: {}
    }) as ViewStyle
  };
}

interface ThemeContextValue {
  mode: ThemeMode;
  colors: ThemePalette;
  shadows: Record<"card" | "elevated" | "tabBar", ViewStyle>;
  toggleMode: () => void;
  setMode: (mode: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useColorScheme();
  const [overrideMode, setOverrideMode] = useState<ThemeMode | null>(null);
  const mode: ThemeMode =
    overrideMode ?? (systemScheme === "dark" ? "dark" : "light");

  const value = useMemo<ThemeContextValue>(
    () => ({
      mode,
      colors: mode === "dark" ? darkPalette : lightPalette,
      shadows: getShadows(mode),
      toggleMode: () =>
        setOverrideMode((prev) => {
          const current = prev ?? (systemScheme === "dark" ? "dark" : "light");
          return current === "dark" ? "light" : "dark";
        }),
      setMode: (next) => setOverrideMode(next)
    }),
    [mode, systemScheme]
  );

  return React.createElement(ThemeContext.Provider, { value }, children);
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme must be used inside ThemeProvider");
  }
  return ctx;
}

export const TOP_SAFE_INSET =
  Platform.OS === "android" ? (StatusBar.currentHeight ?? 24) : 0;

export function maskIban(iban: string): string {
  const clean = iban.replace(/\s+/g, "");
  if (clean.length <= 8) return iban;
  return `${clean.slice(0, 4)} •••• •••• ${clean.slice(-4)}`;
}

export function getDaysUntil(isoDate?: string): number | null {
  if (!isoDate) return null;
  const target = new Date(isoDate);
  if (Number.isNaN(target.getTime())) return null;
  const diffMs = target.getTime() - Date.now();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

export function formatShortDate(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  const today = new Date();
  const isSameDay = (a: Date, b: Date) =>
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();

  if (isSameDay(parsed, today)) return "Hoy";

  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  if (isSameDay(parsed, yesterday)) return "Ayer";

  return parsed.toLocaleDateString("es-ES", {
    day: "numeric",
    month: "short",
    year: parsed.getFullYear() !== today.getFullYear() ? "numeric" : undefined
  });
}

export function getInitials(name?: string): string {
  if (!name?.trim()) return "FP";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
}
