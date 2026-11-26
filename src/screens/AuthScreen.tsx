import React, { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View
} from "react-native";
import { mobileApiClient, type AuthTokensResponse } from "../services/api";
import { radius, useTheme } from "../theme";

interface AuthScreenProps {
  onAuthenticated: (res: AuthTokensResponse) => void;
}

export function AuthScreen({ onAuthenticated }: AuthScreenProps) {
  const { mode, colors, shadows, toggleMode } = useTheme();
  const [modeAuth, setModeAuth] = useState<"login" | "register">("login");
  const [name, setName] = useState("Pablo");
  const [email, setEmail] = useState("demo@finperk.app");
  const [password, setPassword] = useState("finperk1234");
  const [showPassword, setShowPassword] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit() {
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError("Introduce tu correo electrónico y contraseña.");
      return;
    }
    if (modeAuth === "register" && !name.trim()) {
      setError("Introduce tu nombre para crear la cuenta.");
      return;
    }

    setBusy(true);
    setError(null);
    try {
      const res =
        modeAuth === "register"
          ? await mobileApiClient.register(trimmedEmail, password, name.trim())
          : await mobileApiClient.login(trimmedEmail, password);

      const platform = Platform.OS === "ios" ? "ios" : "android";
      await mobileApiClient
        .registerPushDevice(
          res.access_token,
          `expo_${platform}_push_token`,
          platform
        )
        .catch(() => undefined);

      onAuthenticated(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error de autenticación");
    } finally {
      setBusy(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={[styles.root, { backgroundColor: colors.bg }]}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topBar}>
          <View style={styles.brandRow}>
            <View
              style={[styles.logoMark, { backgroundColor: colors.primary }]}
            >
              <Text style={[styles.logoMarkText, { color: colors.onPrimary }]}>
                F
              </Text>
            </View>
            <Text style={[styles.brandName, { color: colors.textPrimary }]}>
              Finperk
            </Text>
          </View>

          <Pressable
            style={({ pressed }) => [
              styles.themeToggle,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border
              },
              pressed && styles.pressed
            ]}
            onPress={toggleMode}
            accessibilityLabel="Cambiar tema claro u oscuro"
          >
            <Text style={[styles.themeToggleText, { color: colors.textSecondary }]}>
              {mode === "dark" ? "☀ Claro" : "☾ Oscuro"}
            </Text>
          </Pressable>
        </View>

        <View style={styles.hero}>
          <Text style={[styles.heroTitle, { color: colors.textPrimary }]}>
            Tus finanzas personales, claras y sin comisiones.
          </Text>
          <View style={styles.badgeRow}>
            <View
              style={[
                styles.featurePill,
                {
                  backgroundColor: colors.primarySoft,
                  borderColor: colors.primaryBorder
                }
              ]}
            >
              <Text
                style={[styles.featurePillText, { color: colors.primaryText }]}
              >
                Banca PSD2
              </Text>
            </View>
            <View
              style={[
                styles.featurePill,
                {
                  backgroundColor: colors.emeraldSoft,
                  borderColor: colors.emeraldBorder
                }
              ]}
            >
              <Text
                style={[styles.featurePillText, { color: colors.emeraldText }]}
              >
                IA Jev
              </Text>
            </View>
            <View
              style={[
                styles.featurePill,
                {
                  backgroundColor: colors.surfaceMuted,
                  borderColor: colors.border
                }
              ]}
            >
              <Text
                style={[
                  styles.featurePillText,
                  { color: colors.textSecondary }
                ]}
              >
                100% gratis
              </Text>
            </View>
          </View>
        </View>

        <View
          style={[
            styles.card,
            shadows.elevated,
            { backgroundColor: colors.surface, borderColor: colors.border }
          ]}
        >
          <View
            style={[
              styles.segmented,
              { backgroundColor: colors.surfaceMuted }
            ]}
          >
            <Pressable
              style={[
                styles.segmentBtn,
                modeAuth === "login" && [
                  shadows.card,
                  { backgroundColor: colors.surfaceElevated }
                ]
              ]}
              onPress={() => {
                setModeAuth("login");
                setError(null);
              }}
            >
              <Text
                style={[
                  styles.segmentText,
                  {
                    color:
                      modeAuth === "login"
                        ? colors.textPrimary
                        : colors.textMuted,
                    fontWeight: modeAuth === "login" ? "700" : "600"
                  }
                ]}
              >
                Iniciar sesión
              </Text>
            </Pressable>
            <Pressable
              style={[
                styles.segmentBtn,
                modeAuth === "register" && [
                  shadows.card,
                  { backgroundColor: colors.surfaceElevated }
                ]
              ]}
              onPress={() => {
                setModeAuth("register");
                setError(null);
              }}
            >
              <Text
                style={[
                  styles.segmentText,
                  {
                    color:
                      modeAuth === "register"
                        ? colors.textPrimary
                        : colors.textMuted,
                    fontWeight: modeAuth === "register" ? "700" : "600"
                  }
                ]}
              >
                Crear cuenta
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

          {modeAuth === "register" && (
            <View style={styles.fieldGroup}>
              <Text style={[styles.label, { color: colors.textSecondary }]}>
                Nombre
              </Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    borderColor:
                      focusedField === "name" ? colors.primary : colors.border,
                    backgroundColor:
                      focusedField === "name"
                        ? colors.surfaceElevated
                        : colors.bg,
                    color: colors.textPrimary
                  }
                ]}
                placeholder="Tu nombre"
                placeholderTextColor={colors.textLight}
                value={name}
                onChangeText={setName}
                onFocus={() => setFocusedField("name")}
                onBlur={() => setFocusedField(null)}
              />
            </View>
          )}

          <View style={styles.fieldGroup}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>
              Correo electrónico
            </Text>
            <TextInput
              style={[
                styles.input,
                {
                  borderColor:
                    focusedField === "email" ? colors.primary : colors.border,
                  backgroundColor:
                    focusedField === "email"
                      ? colors.surfaceElevated
                      : colors.bg,
                  color: colors.textPrimary
                }
              ]}
              placeholder="nombre@ejemplo.es"
              placeholderTextColor={colors.textLight}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
              value={email}
              onChangeText={setEmail}
              onFocus={() => setFocusedField("email")}
              onBlur={() => setFocusedField(null)}
            />
          </View>

          <View style={styles.fieldGroup}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>
              Contraseña
            </Text>
            <View
              style={[
                styles.passwordWrap,
                {
                  borderColor:
                    focusedField === "password"
                      ? colors.primary
                      : colors.border,
                  backgroundColor:
                    focusedField === "password"
                      ? colors.surfaceElevated
                      : colors.bg
                }
              ]}
            >
              <TextInput
                style={[styles.passwordInput, { color: colors.textPrimary }]}
                placeholder="••••••••"
                placeholderTextColor={colors.textLight}
                secureTextEntry={!showPassword}
                value={password}
                onChangeText={setPassword}
                onFocus={() => setFocusedField("password")}
                onBlur={() => setFocusedField(null)}
              />
              <Pressable
                onPress={() => setShowPassword((prev) => !prev)}
                hitSlop={8}
                style={styles.togglePwdBtn}
              >
                <Text
                  style={[styles.togglePwdText, { color: colors.primary }]}
                >
                  {showPassword ? "Ocultar" : "Ver"}
                </Text>
              </Pressable>
            </View>
          </View>

          <Pressable
            style={({ pressed }) => [
              styles.primaryBtn,
              { backgroundColor: colors.primary },
              (pressed || busy) && styles.primaryBtnDisabled
            ]}
            disabled={busy}
            onPress={handleSubmit}
          >
            {busy ? (
              <ActivityIndicator color={colors.onPrimary} />
            ) : (
              <Text
                style={[styles.primaryBtnText, { color: colors.onPrimary }]}
              >
                {modeAuth === "register"
                  ? "Crear cuenta gratis"
                  : "Entrar a Finperk"}
              </Text>
            )}
          </Pressable>
        </View>

        <Text style={[styles.footerNote, { color: colors.textMuted }]}>
          Conexión bancaria cifrada mediante GoCardless PSD2. Nunca almacenamos
          tus claves bancarias.
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: 20,
    paddingVertical: 28
  },
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10
  },
  logoMark: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center"
  },
  logoMarkText: {
    fontSize: 20,
    fontWeight: "900"
  },
  brandName: {
    fontSize: 24,
    fontWeight: "800",
    letterSpacing: -0.4
  },
  themeToggle: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radius.pill,
    borderWidth: 1
  },
  themeToggleText: {
    fontSize: 12,
    fontWeight: "700"
  },
  pressed: {
    opacity: 0.75
  },
  hero: {
    marginBottom: 22
  },
  heroTitle: {
    fontSize: 22,
    fontWeight: "800",
    lineHeight: 30,
    letterSpacing: -0.3
  },
  badgeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 14
  },
  featurePill: {
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill
  },
  featurePillText: {
    fontSize: 12,
    fontWeight: "700"
  },
  card: {
    borderRadius: radius.xl,
    borderWidth: 1,
    padding: 20
  },
  segmented: {
    flexDirection: "row",
    padding: 4,
    borderRadius: radius.md,
    marginBottom: 18
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 9,
    alignItems: "center"
  },
  segmentText: {
    fontSize: 13
  },
  errorBox: {
    borderWidth: 1,
    borderRadius: radius.sm,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 14
  },
  errorText: {
    fontSize: 13,
    fontWeight: "600"
  },
  fieldGroup: {
    marginBottom: 14
  },
  label: {
    fontSize: 12,
    fontWeight: "700",
    marginBottom: 6
  },
  input: {
    borderWidth: 1.5,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15
  },
  passwordWrap: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.5,
    borderRadius: radius.md,
    paddingLeft: 14,
    paddingRight: 10
  },
  passwordInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 15
  },
  togglePwdBtn: {
    paddingHorizontal: 6,
    paddingVertical: 6
  },
  togglePwdText: {
    fontSize: 12,
    fontWeight: "700"
  },
  primaryBtn: {
    paddingVertical: 14,
    borderRadius: radius.md,
    alignItems: "center",
    marginTop: 6
  },
  primaryBtnDisabled: {
    opacity: 0.75
  },
  primaryBtnText: {
    fontSize: 15,
    fontWeight: "700"
  },
  footerNote: {
    marginTop: 20,
    fontSize: 12,
    textAlign: "center",
    lineHeight: 18,
    paddingHorizontal: 8
  }
});
