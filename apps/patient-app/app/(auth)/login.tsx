import { useState } from "react"
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator,
} from "react-native"
import { router } from "expo-router"
import { supabase } from "@/services/supabase"
import { Colors } from "@/constants/theme"

export default function LoginScreen() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleLogin() {
    if (!email || !password) { setError("Please fill in all fields"); return }
    setLoading(true)
    setError(null)
    const { data, error: authError } = await supabase.auth.signInWithPassword({ email, password })
    if (authError || !data.user) {
      setError(authError?.message ?? "Sign in failed")
      setLoading(false)
      return
    }
    const role = data.user.app_metadata?.role
    if (role && role !== "patient") {
      await supabase.auth.signOut()
      setError("This app is for patients only.")
      setLoading(false)
      return
    }
    router.replace("/(app)/")
  }

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">

        {/* Hero */}
        <View style={styles.hero}>
          <View style={styles.logoBox}>
            <Text style={styles.logoPlus}>+</Text>
          </View>
          <Text style={styles.heroTitle}>ClinicOS</Text>
          <Text style={styles.heroSub}>Health Solution</Text>
          <View style={styles.heroStats}>
            {[["50+","Doctors"], ["12","Depts"], ["10K+","Patients"]].map(([v, l]) => (
              <View key={l} style={styles.statBox}>
                <Text style={styles.statValue}>{v}</Text>
                <Text style={styles.statLabel}>{l}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Form */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Welcome back</Text>
          <Text style={styles.cardSub}>Sign in to manage your appointments</Text>

          <Text style={styles.label}>EMAIL</Text>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            placeholder="patient@example.com"
            placeholderTextColor={Colors.textMuted}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />

          <Text style={styles.label}>PASSWORD</Text>
          <TextInput
            style={styles.input}
            value={password}
            onChangeText={setPassword}
            placeholder="••••••••"
            placeholderTextColor={Colors.textMuted}
            secureTextEntry
          />

          {error && (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          <TouchableOpacity
            style={[styles.btn, loading && styles.btnDisabled]}
            onPress={handleLogin}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Sign In</Text>}
          </TouchableOpacity>

          <TouchableOpacity onPress={() => router.push("/(auth)/signup")} style={styles.linkRow}>
            <Text style={styles.linkText}>New patient? <Text style={styles.link}>Create account</Text></Text>
          </TouchableOpacity>
        </View>

      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  flex:         { flex: 1, backgroundColor: Colors.primary },
  container:    { flexGrow: 1 },
  hero:         { backgroundColor: Colors.primary, alignItems: "center", paddingTop: 64, paddingBottom: 40, paddingHorizontal: 24 },
  logoBox:      { width: 56, height: 56, borderRadius: 16, backgroundColor: "rgba(255,255,255,0.2)", alignItems: "center", justifyContent: "center", marginBottom: 12 },
  logoPlus:     { fontSize: 32, fontWeight: "700", color: "#fff" },
  heroTitle:    { fontSize: 28, fontWeight: "800", color: "#fff", letterSpacing: -0.5 },
  heroSub:      { fontSize: 13, color: "rgba(255,255,255,0.7)", marginTop: 2, marginBottom: 24 },
  heroStats:    { flexDirection: "row", gap: 16 },
  statBox:      { backgroundColor: "rgba(255,255,255,0.15)", borderRadius: 16, paddingHorizontal: 16, paddingVertical: 10, alignItems: "center" },
  statValue:    { fontSize: 18, fontWeight: "800", color: "#fff" },
  statLabel:    { fontSize: 10, color: "rgba(255,255,255,0.7)", marginTop: 1 },
  card:         { backgroundColor: Colors.bg, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 28, flex: 1, minHeight: 480 },
  cardTitle:    { fontSize: 22, fontWeight: "800", color: Colors.text, marginBottom: 4 },
  cardSub:      { fontSize: 13, color: Colors.textSecondary, marginBottom: 28 },
  label:        { fontSize: 10, fontWeight: "700", color: Colors.textMuted, letterSpacing: 1.2, marginBottom: 6, marginTop: 16 },
  input:        { backgroundColor: Colors.card, borderWidth: 1.5, borderColor: Colors.border, borderRadius: 14, paddingHorizontal: 16, paddingVertical: 13, fontSize: 15, color: Colors.text },
  errorBox:     { backgroundColor: Colors.errorPale, borderRadius: 12, padding: 12, marginTop: 12 },
  errorText:    { fontSize: 13, color: Colors.error },
  btn:          { backgroundColor: Colors.primary, borderRadius: 16, paddingVertical: 15, alignItems: "center", marginTop: 28 },
  btnDisabled:  { opacity: 0.6 },
  btnText:      { color: "#fff", fontSize: 15, fontWeight: "700" },
  linkRow:      { alignItems: "center", marginTop: 20 },
  linkText:     { fontSize: 13, color: Colors.textSecondary },
  link:         { color: Colors.primary, fontWeight: "700" },
})
