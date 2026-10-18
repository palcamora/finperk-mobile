import React, { useState } from "react";
import { Platform, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { mobileApiClient, type AuthTokensResponse } from "../services/api";

interface AuthScreenProps {
  onAuthenticated: (res: AuthTokensResponse) => void;
}

export function AuthScreen({ onAuthenticated }: AuthScreenProps) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("Pablo");
  const [email, setEmail] = useState("demo@finperk.app");
  const [password, setPassword] = useState("finperk1234");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit() {
    setBusy(true);
    setError(null);
    try {
      const res =
        mode === "register"
          ? await mobileApiClient.register(email, password, name)
          : await mobileApiClient.login(email, password);

      // Register native FCM/APNs push device token after login
      const platform = Platform.OS === "ios" ? "ios" : "android";
      await mobileApiClient
        .registerPushDevice(res.access_token, `expo_${platform}_push_token`, platform)
        .catch(() => undefined);

      onAuthenticated(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error de autenticación");
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Finperk Mobile</Text>
      <Text style={styles.subtitle}>
        Banca española PSD2 (GoCardless) · Categorización Jev AI · 100% gratis
      </Text>

      <View style={styles.switchRow}>
        <Pressable
          style={[styles.switchBtn, mode === "login" && styles.switchBtnActive]}
          onPress={() => setMode("login")}
        >
          <Text style={mode === "login" ? styles.switchTextActive : styles.switchText}>
            Entrar
          </Text>
        </Pressable>
        <Pressable
          style={[styles.switchBtn, mode === "register" && styles.switchBtnActive]}
          onPress={() => setMode("register")}
        >
          <Text style={mode === "register" ? styles.switchTextActive : styles.switchText}>
            Registro
          </Text>
        </Pressable>
      </View>

      {error && <Text style={styles.error}>{error}</Text>}

      {mode === "register" && (
        <TextInput
          style={styles.input}
          placeholder="Nombre"
          value={name}
          onChangeText={setName}
        />
      )}
      <TextInput
        style={styles.input}
        placeholder="Email"
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />
      <TextInput
        style={styles.input}
        placeholder="Contraseña"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      <Pressable style={styles.primaryBtn} disabled={busy} onPress={handleSubmit}>
        <Text style={styles.primaryBtnText}>
          {busy ? "Cargando..." : mode === "register" ? "Crear Cuenta" : "Iniciar Sesión"}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    margin: 20,
    padding: 20,
    borderRadius: 12,
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e2e8f0"
  },
  title: { fontSize: 22, fontWeight: "700", color: "#0f172a" },
  subtitle: { fontSize: 13, color: "#64748b", marginTop: 4, marginBottom: 16 },
  switchRow: { flexDirection: "row", gap: 8, marginBottom: 14 },
  switchBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#cbd5e1",
    alignItems: "center"
  },
  switchBtnActive: { backgroundColor: "#0f172a", borderColor: "#0f172a" },
  switchText: { color: "#0f172a", fontWeight: "600" },
  switchTextActive: { color: "#ffffff", fontWeight: "600" },
  input: {
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 8,
    padding: 10,
    marginBottom: 10
  },
  primaryBtn: {
    backgroundColor: "#2563eb",
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 6
  },
  primaryBtnText: { color: "#ffffff", fontWeight: "700" },
  error: { color: "#dc2626", marginBottom: 10, fontSize: 13 }
});
