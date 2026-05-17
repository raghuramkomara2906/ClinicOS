import { useEffect, useState, useCallback } from "react"
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  RefreshControl, ActivityIndicator, SafeAreaView,
} from "react-native"
import { router } from "expo-router"
import { supabase } from "@/services/supabase"
import { fetchMyAppointments } from "@/services/api"
import type { Appointment } from "@/services/api"
import { Colors, STATUS_COLOR } from "@/constants/theme"

export default function AppointmentsScreen() {
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [patientId, setPatientId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [userName, setUserName] = useState("")

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) return
      setPatientId(data.user.id)
      supabase
        .from("profiles")
        .select("full_name")
        .eq("id", data.user.id)
        .single()
        .then(({ data: p }) => setUserName(p?.full_name?.split(" ")[0] ?? ""))
    })
  }, [])

  const load = useCallback(async () => {
    try {
      const appts = await fetchMyAppointments()
      setAppointments(appts)
    } catch {}
    setLoading(false)
    setRefreshing(false)
  }, [])

  useEffect(() => { load() }, [load])

  const upcoming = appointments.filter(a => ["waiting","with_nurse","with_doctor","booked"].includes(a.status))
  const past = appointments.filter(a => ["completed","cancelled"].includes(a.status))

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Hello, {userName || "there"} 👋</Text>
          <Text style={styles.subGreeting}>Making Health Care Better Together</Text>
        </View>
        <TouchableOpacity style={styles.bookBtn} onPress={() => router.push("/(app)/book")}>
          <Text style={styles.bookBtnText}>+ Book</Text>
        </TouchableOpacity>
      </View>

      {/* Stats row */}
      <View style={styles.statsRow}>
        <View style={[styles.statCard, { backgroundColor: Colors.primaryPale }]}>
          <Text style={[styles.statNum, { color: Colors.primary }]}>{upcoming.length}</Text>
          <Text style={styles.statLbl}>Upcoming</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: Colors.successPale }]}>
          <Text style={[styles.statNum, { color: Colors.success }]}>{past.filter(a => a.status === "completed").length}</Text>
          <Text style={styles.statLbl}>Completed</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: Colors.warningPale }]}>
          <Text style={[styles.statNum, { color: Colors.warning }]}>{appointments.length}</Text>
          <Text style={styles.statLbl}>Total</Text>
        </View>
      </View>

      {loading ? (
        <View style={styles.centered}><ActivityIndicator color={Colors.primary} size="large" /></View>
      ) : (
        <FlatList
          data={[
            ...(upcoming.length > 0 ? [{ type: "header", title: "UPCOMING" } as const] : []),
            ...upcoming.map(a => ({ type: "item", data: a } as const)),
            ...(past.length > 0 ? [{ type: "header", title: "PAST VISITS" } as const] : []),
            ...past.map(a => ({ type: "item", data: a } as const)),
          ]}
          keyExtractor={(item, i) => item.type === "item" ? item.data.id : `h-${i}`}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load() }} tintColor={Colors.primary} />}
          contentContainerStyle={styles.list}
          ListEmptyComponent={<EmptyState />}
          renderItem={({ item }) => {
            if (item.type === "header") return <Text style={styles.sectionLabel}>{item.title}</Text>
            return <AppointmentCard appointment={item.data} />
          }}
        />
      )}
    </SafeAreaView>
  )
}

function AppointmentCard({ appointment: a }: { appointment: Appointment }) {
  const status = STATUS_COLOR[a.status] ?? STATUS_COLOR.waiting
  const date = new Date(a.visit_date)

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={() => router.push({ pathname: "/(app)/appointment/[id]", params: { id: a.id } })}
      activeOpacity={0.85}
    >
      {/* Date column */}
      <View style={[styles.dateBox, { backgroundColor: Colors.primaryPale }]}>
        <Text style={[styles.dateDay, { color: Colors.primary }]}>{date.getDate()}</Text>
        <Text style={[styles.dateMon, { color: Colors.primary }]}>{date.toLocaleString("default", { month: "short" }).toUpperCase()}</Text>
      </View>

      <View style={styles.cardBody}>
        <Text style={styles.complaint} numberOfLines={1}>{a.chief_complaint ?? "General Appointment"}</Text>
        {a.slot_time && <Text style={styles.time}>🕐 {formatTime(a.slot_time)}</Text>}
        <View style={[styles.badge, { backgroundColor: status.bg }]}>
          <Text style={[styles.badgeText, { color: status.text }]}>{status.label}</Text>
        </View>
      </View>

      <Text style={styles.arrow}>›</Text>
    </TouchableOpacity>
  )
}

function EmptyState() {
  return (
    <View style={styles.empty}>
      <Text style={styles.emptyIcon}>📅</Text>
      <Text style={styles.emptyTitle}>No appointments yet</Text>
      <Text style={styles.emptySub}>Book your first appointment to get started</Text>
      <TouchableOpacity style={styles.emptyBtn} onPress={() => router.push("/(app)/book")}>
        <Text style={styles.emptyBtnText}>Make an Appointment</Text>
      </TouchableOpacity>
    </View>
  )
}

function formatTime(t: string) {
  const [h, m] = t.split(":").map(Number)
  const ampm = h >= 12 ? "PM" : "AM"
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${ampm}`
}

const styles = StyleSheet.create({
  safe:          { flex: 1, backgroundColor: Colors.bg },
  header:        { backgroundColor: Colors.primary, paddingTop: 20, paddingBottom: 24, paddingHorizontal: 20, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  greeting:      { fontSize: 20, fontWeight: "800", color: "#fff" },
  subGreeting:   { fontSize: 11, color: "rgba(255,255,255,0.75)", marginTop: 2 },
  bookBtn:       { backgroundColor: "rgba(255,255,255,0.2)", borderRadius: 20, paddingHorizontal: 16, paddingVertical: 8 },
  bookBtnText:   { color: "#fff", fontSize: 13, fontWeight: "700" },
  statsRow:      { flexDirection: "row", gap: 10, paddingHorizontal: 20, paddingVertical: 16 },
  statCard:      { flex: 1, borderRadius: 16, paddingVertical: 14, alignItems: "center" },
  statNum:       { fontSize: 22, fontWeight: "800" },
  statLbl:       { fontSize: 10, color: Colors.textSecondary, marginTop: 2, fontWeight: "600" },
  centered:      { flex: 1, alignItems: "center", justifyContent: "center" },
  list:          { paddingHorizontal: 20, paddingBottom: 24 },
  sectionLabel:  { fontSize: 10, fontWeight: "700", color: Colors.textMuted, letterSpacing: 1.2, marginTop: 16, marginBottom: 10 },
  card:          { backgroundColor: Colors.card, borderRadius: 18, padding: 16, flexDirection: "row", alignItems: "center", gap: 14, marginBottom: 10, borderWidth: 1, borderColor: Colors.border },
  dateBox:       { width: 48, height: 56, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  dateDay:       { fontSize: 20, fontWeight: "800" },
  dateMon:       { fontSize: 9, fontWeight: "700", marginTop: -2 },
  cardBody:      { flex: 1, gap: 4 },
  complaint:     { fontSize: 14, fontWeight: "700", color: Colors.text },
  time:          { fontSize: 12, color: Colors.textSecondary },
  badge:         { alignSelf: "flex-start", borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  badgeText:     { fontSize: 10, fontWeight: "700" },
  arrow:         { fontSize: 24, color: Colors.textMuted },
  empty:         { alignItems: "center", paddingTop: 60, paddingHorizontal: 40 },
  emptyIcon:     { fontSize: 48, marginBottom: 16 },
  emptyTitle:    { fontSize: 18, fontWeight: "700", color: Colors.text },
  emptySub:      { fontSize: 13, color: Colors.textSecondary, textAlign: "center", marginTop: 6 },
  emptyBtn:      { marginTop: 24, backgroundColor: Colors.primary, borderRadius: 16, paddingHorizontal: 28, paddingVertical: 14 },
  emptyBtnText:  { color: "#fff", fontWeight: "700", fontSize: 14 },
})
