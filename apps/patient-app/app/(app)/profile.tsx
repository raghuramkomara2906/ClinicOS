import { useEffect, useState } from "react"
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView, Alert, ActivityIndicator } from "react-native"
import { router } from "expo-router"
import { supabase } from "@/services/supabase"
import { Colors } from "@/constants/theme"

type Profile = { full_name: string | null; role: string | null }

export default function ProfileScreen() {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [email, setEmail] = useState("")
  const [loading, setLoading] = useState(true)
  const [signingOut, setSigningOut] = useState(false)

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) return
      setEmail(data.user.email ?? "")
      supabase.from("profiles").select("full_name, role").eq("id", data.user.id).single()
        .then(({ data: p }) => { setProfile(p); setLoading(false) })
    })
  }, [])

  async function handleSignOut() {
    Alert.alert("Sign Out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      { text: "Sign Out", style: "destructive", onPress: async () => {
        setSigningOut(true)
        await supabase.auth.signOut()
        router.replace("/(auth)/login")
      }},
    ])
  }

  const initials = profile?.full_name?.split(" ").map(w => w[0]).slice(0, 2).join("").toUpperCase() ?? "?"

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Profile</Text>
        <Text style={styles.headerSub}>ClinicOS Patient</Text>
      </View>

      {loading ? (
        <View style={styles.centered}><ActivityIndicator color={Colors.primary} /></View>
      ) : (
        <View style={styles.content}>
          {/* Avatar */}
          <View style={styles.avatarWrap}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{initials}</Text>
            </View>
            <Text style={styles.name}>{profile?.full_name ?? "Patient"}</Text>
            <Text style={styles.emailText}>{email}</Text>
            <View style={styles.roleBadge}>
              <Text style={styles.roleBadgeText}>Patient</Text>
            </View>
          </View>

          {/* Info */}
          <View style={styles.infoCard}>
            {[
              { label: "Full Name", value: profile?.full_name ?? "—" },
              { label: "Email",     value: email || "—" },
              { label: "Role",      value: "Patient" },
            ].map(({ label, value }) => (
              <View key={label} style={styles.infoRow}>
                <Text style={styles.infoLabel}>{label}</Text>
                <Text style={styles.infoValue}>{value}</Text>
              </View>
            ))}
          </View>

          {/* Health card */}
          <View style={styles.healthCard}>
            <Text style={styles.healthCardTitle}>Making Health Care</Text>
            <Text style={styles.healthCardSub}>Better Together</Text>
            <Text style={styles.healthCardNote}>ClinicOS Patient Network</Text>
          </View>

          {/* Sign out */}
          <TouchableOpacity
            style={[styles.signOutBtn, signingOut && styles.signOutBtnDisabled]}
            onPress={handleSignOut}
            disabled={signingOut}
            activeOpacity={0.85}
          >
            {signingOut
              ? <ActivityIndicator color={Colors.error} />
              : <Text style={styles.signOutText}>Sign Out</Text>
            }
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe:               { flex: 1, backgroundColor: Colors.bg },
  centered:           { flex: 1, alignItems: "center", justifyContent: "center" },
  header:             { backgroundColor: Colors.primary, paddingTop: 20, paddingBottom: 24, paddingHorizontal: 20 },
  headerTitle:        { fontSize: 22, fontWeight: "800", color: "#fff" },
  headerSub:          { fontSize: 11, color: "rgba(255,255,255,0.75)", marginTop: 3 },
  content:            { padding: 20, gap: 16 },
  avatarWrap:         { alignItems: "center", paddingVertical: 20 },
  avatar:             { width: 80, height: 80, borderRadius: 40, alignItems: "center", justifyContent: "center", marginBottom: 12, backgroundColor: Colors.primary },
  avatarText:         { fontSize: 28, fontWeight: "800", color: "#fff" },
  name:               { fontSize: 20, fontWeight: "800", color: Colors.text },
  emailText:          { fontSize: 13, color: Colors.textSecondary, marginTop: 4 },
  roleBadge:          { marginTop: 10, backgroundColor: Colors.primaryPale, borderRadius: 20, paddingHorizontal: 16, paddingVertical: 5 },
  roleBadgeText:      { fontSize: 12, fontWeight: "700", color: Colors.primary },
  infoCard:           { backgroundColor: Colors.card, borderRadius: 18, borderWidth: 1, borderColor: Colors.border, overflow: "hidden" },
  infoRow:            { flexDirection: "row", justifyContent: "space-between", paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: Colors.border },
  infoLabel:          { fontSize: 13, color: Colors.textSecondary, fontWeight: "600" },
  infoValue:          { fontSize: 13, color: Colors.text, fontWeight: "600" },
  healthCard:         { borderRadius: 20, padding: 20, alignItems: "center", background: "linear-gradient(135deg, #1565C0, #42A5F5)", backgroundColor: Colors.primary },
  healthCardTitle:    { fontSize: 18, fontWeight: "800", color: "#fff" },
  healthCardSub:      { fontSize: 14, color: "rgba(255,255,255,0.85)", marginTop: 2, fontWeight: "600" },
  healthCardNote:     { fontSize: 11, color: "rgba(255,255,255,0.6)", marginTop: 8 },
  signOutBtn:         { backgroundColor: Colors.errorPale, borderRadius: 16, paddingVertical: 15, alignItems: "center" },
  signOutBtnDisabled: { opacity: 0.5 },
  signOutText:        { color: Colors.error, fontSize: 14, fontWeight: "700" },
})
