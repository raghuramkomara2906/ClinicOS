import { useState } from "react"
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator,
} from "react-native"
import { router } from "expo-router"
import { supabase } from "@/services/supabase"
import { Colors } from "@/constants/theme"

export default function SignupScreen() {
  const [fullName, setFullName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSignup() {
    if (!fullName || !email || !password) { setError("All fields are required"); return }
    if (fullName.trim().length < 2) { setError("Name must be at least 2 characters"); return }
    if (password.length < 8) { setError("Password must be at least 8 characters"); return }
    setLoading(true)
    setError(null)

    const CLINIC_SLUG = process.env.EXPO_PUBLIC_DEFAULT_CLINIC_SLUG ?? "sunrise"
    const res = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/api/auth/signup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fullName, email, password, clinicSlug: CLINIC_SLUG }),
    })
    const data = await res.json()
    if (!res.ok) {
      setError(data?.error ?? "Registration failed")
      setLoading(false)
      return
    }
    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password })
    if (signInError) {
      setError("Account created — please sign in.")
      router.replace("/(auth)/login")
    } else {
      router.replace("/(app)/")
    }
  }

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">

        <View style={styles.hero}>
          <View style={styles.logoBox}>
            <Text style={styles.logoPlus}>+</Text>
          </View>
          <Text style={styles.heroTitle}>Create Account</Text>
          <Text style={styles.heroSub}>Join ClinicOS Patient Network</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>New Patient</Text>
          <Text style={styles.cardSub}>Fill in your details to get started</Text>

          <Text style={styles.label}>FULL NAME</Text>
          <TextInput
            style={styles.input}
            value={fullName}
            onChangeText={setFullName}
            placeholder="John Doe"
            placeholderTextColor={Colors.textMuted}
            autoCapitalize="words"
          />

          <Text style={styles.label}>EMAIL</Text>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            placeholder="john@example.com"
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
            placeholder="Min. 8 characters"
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
            onPress={handleSignup}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Create Account</Text>}
          </TouchableOpacity>

          <TouchableOpacity onPress={() => router.back()} style={styles.linkRow}>
            <Text style={styles.linkText}>Already have an account? <Text style={styles.link}>Sign in</Text></Text>
          </TouchableOpacity>
        </View>

      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  flex:        { flex: 1, backgroundColor: Colors.primary },
  container:   { flexGrow: 1 },
  hero:        { backgroundColor: Colors.primary, alignItems: "center", paddingTop: 64, paddingBottom: 40, paddingHorizontal: 24 },
  logoBox:     { width: 56, height: 56, borderRadius: 16, backgroundColor: "rgba(255,255,255,0.2)", alignItems: "center", justifyContent: "center", marginBottom: 12 },
  logoPlus:    { fontSize: 32, fontWeight: "700", color: "#fff" },
  heroTitle:   { fontSize: 28, fontWeight: "800", color: "#fff", letterSpacing: -0.5 },
  heroSub:     { fontSize: 13, color: "rgba(255,255,255,0.7)", marginTop: 2 },
  card:        { backgroundColor: Colors.bg, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 28, flex: 1, minHeight: 480 },
  cardTitle:   { fontSize: 22, fontWeight: "800", color: Colors.text, marginBottom: 4 },
  cardSub:     { fontSize: 13, color: Colors.textSecondary, marginBottom: 28 },
  label:       { fontSize: 10, fontWeight: "700", color: Colors.textMuted, letterSpacing: 1.2, marginBottom: 6, marginTop: 16 },
  input:       { backgroundColor: Colors.card, borderWidth: 1.5, borderColor: Colors.border, borderRadius: 14, paddingHorizontal: 16, paddingVertical: 13, fontSize: 15, color: Colors.text },
  errorBox:    { backgroundColor: Colors.errorPale, borderRadius: 12, padding: 12, marginTop: 12 },
  errorText:   { fontSize: 13, color: Colors.error },
  btn:         { backgroundColor: Colors.primary, borderRadius: 16, paddingVertical: 15, alignItems: "center", marginTop: 28 },
  btnDisabled: { opacity: 0.6 },
  btnText:     { color: "#fff", fontSize: 15, fontWeight: "700" },
  linkRow:     { alignItems: "center", marginTop: 20 },
  linkText:    { fontSize: 13, color: Colors.textSecondary },
  link:        { color: Colors.primary, fontWeight: "700" },
})
