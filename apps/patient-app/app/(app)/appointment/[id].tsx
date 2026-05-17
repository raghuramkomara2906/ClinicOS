import { useEffect, useState } from "react"
import {
  View, Text, TouchableOpacity, StyleSheet, SafeAreaView,
  ActivityIndicator, Alert, ScrollView,
} from "react-native"
import { useLocalSearchParams, router } from "expo-router"
import { supabase } from "@/services/supabase"
import { cancelAppointment, type Appointment } from "@/services/api"
import { Colors, STATUS_COLOR } from "@/constants/theme"

function formatTime(t: string) {
  const [h, m] = t.split(":").map(Number)
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`
}

export default function AppointmentDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const [appt, setAppt] = useState<Appointment | null>(null)
  const [loading, setLoading] = useState(true)
  const [cancelling, setCancelling] = useState(false)

  useEffect(() => {
    supabase
      .from("visits")
      .select("id, visit_date, status, chief_complaint, slot_id, clinic_slots(slot_time)")
      .eq("id", id)
      .single()
      .then(({ data }) => {
        if (data) {
          setAppt({
            id: data.id,
            visit_date: data.visit_date,
            status: data.status,
            chief_complaint: data.chief_complaint,
            slot_id: data.slot_id,
            slot_time: (data.clinic_slots as any)?.slot_time ?? null,
          })
        }
        setLoading(false)
      })
  }, [id])

  async function handleCancel() {
    Alert.alert(
      "Cancel Appointment",
      "Are you sure you want to cancel this appointment?",
      [
        { text: "Keep it", style: "cancel" },
        {
          text: "Cancel Appointment",
          style: "destructive",
          onPress: async () => {
            setCancelling(true)
            try {
              await cancelAppointment(id)
              router.replace("/(app)/")
            } catch (err: any) {
              Alert.alert("Error", err.message)
              setCancelling(false)
            }
          },
        },
      ]
    )
  }

  function handleReschedule() {
    router.push("/(app)/book")
  }

  if (loading) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.centered}><ActivityIndicator color={Colors.primary} size="large" /></View>
      </SafeAreaView>
    )
  }

  if (!appt) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.centered}><Text style={styles.notFound}>Appointment not found</Text></View>
      </SafeAreaView>
    )
  }

  const status = STATUS_COLOR[appt.status] ?? STATUS_COLOR.waiting
  const date = new Date(appt.visit_date)
  const canModify = ["waiting", "booked"].includes(appt.status)

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.back}>
          <Text style={styles.backArrow}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Appointment</Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>

        {/* Status card */}
        <View style={[styles.statusCard, { backgroundColor: status.bg }]}>
          <Text style={[styles.statusText, { color: status.text }]}>{status.label}</Text>
          <Text style={[styles.statusSub, { color: status.text }]}>
            {appt.status === "waiting" ? "You're in the queue" :
             appt.status === "booked" ? "Your slot is confirmed" :
             appt.status === "with_nurse" ? "Currently with nursing staff" :
             appt.status === "with_doctor" ? "Currently with the doctor" :
             appt.status === "completed" ? "Visit completed" : "Appointment cancelled"}
          </Text>
        </View>

        {/* Details */}
        <View style={styles.detailCard}>
          <DetailRow label="Date" value={date.toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })} />
          {appt.slot_time && <DetailRow label="Time" value={formatTime(appt.slot_time)} />}
          <DetailRow label="Reason" value={appt.chief_complaint ?? "General appointment"} />
          <DetailRow label="Visit ID" value={appt.id.slice(0, 8).toUpperCase()} mono />
        </View>

        {/* Timeline */}
        <Text style={styles.sectionLabel}>VISIT TIMELINE</Text>
        <View style={styles.timeline}>
          {[
            { step: "booked",      label: "Appointment booked"   },
            { step: "waiting",     label: "Checked in & waiting" },
            { step: "with_nurse",  label: "Nurse assessment"      },
            { step: "with_doctor", label: "Doctor consultation"   },
            { step: "completed",   label: "Visit completed"       },
          ].map(({ step, label }, i) => {
            const steps = ["booked","waiting","with_nurse","with_doctor","completed"]
            const currentIdx = steps.indexOf(appt.status)
            const stepIdx = steps.indexOf(step)
            const done = stepIdx <= currentIdx && appt.status !== "cancelled"
            return (
              <View key={step} style={styles.timelineRow}>
                <View style={[styles.timelineDot, done && styles.timelineDotDone]} />
                {i < 4 && <View style={[styles.timelineLine, done && stepIdx < currentIdx && styles.timelineLineDone]} />}
                <Text style={[styles.timelineLabel, done && styles.timelineLabelDone]}>{label}</Text>
              </View>
            )
          })}
        </View>

        {/* Actions */}
        {canModify && (
          <View style={styles.actions}>
            <TouchableOpacity style={styles.rescheduleBtn} onPress={handleReschedule} activeOpacity={0.85}>
              <Text style={styles.rescheduleBtnText}>Reschedule</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.cancelBtn, cancelling && styles.cancelBtnDisabled]}
              onPress={handleCancel}
              disabled={cancelling}
              activeOpacity={0.85}
            >
              {cancelling
                ? <ActivityIndicator color={Colors.error} />
                : <Text style={styles.cancelBtnText}>Cancel Appointment</Text>
              }
            </TouchableOpacity>
          </View>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  )
}

function DetailRow({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={[styles.detailValue, mono && styles.detailMono]}>{value}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  safe:                { flex: 1, backgroundColor: Colors.bg },
  centered:            { flex: 1, alignItems: "center", justifyContent: "center" },
  notFound:            { fontSize: 15, color: Colors.textSecondary },
  header:              { backgroundColor: Colors.primary, flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingTop: 16, paddingBottom: 20, paddingHorizontal: 20 },
  back:                { width: 36, height: 36, borderRadius: 18, backgroundColor: "rgba(255,255,255,0.2)", alignItems: "center", justifyContent: "center" },
  backArrow:           { color: "#fff", fontSize: 20, fontWeight: "700" },
  headerTitle:         { fontSize: 17, fontWeight: "800", color: "#fff" },
  scroll:              { padding: 20, gap: 16 },
  statusCard:          { borderRadius: 20, padding: 20, alignItems: "center", gap: 4 },
  statusText:          { fontSize: 20, fontWeight: "800" },
  statusSub:           { fontSize: 12, opacity: 0.8 },
  detailCard:          { backgroundColor: Colors.card, borderRadius: 18, borderWidth: 1, borderColor: Colors.border, overflow: "hidden" },
  detailRow:           { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: Colors.border },
  detailLabel:         { fontSize: 12, color: Colors.textSecondary, fontWeight: "600", flex: 1 },
  detailValue:         { fontSize: 13, color: Colors.text, fontWeight: "600", flex: 2, textAlign: "right" },
  detailMono:          { fontFamily: Platform.OS === "ios" ? "Courier" : "monospace", fontSize: 12 },
  sectionLabel:        { fontSize: 10, fontWeight: "700", color: Colors.textMuted, letterSpacing: 1.2, marginTop: 4 },
  timeline:            { backgroundColor: Colors.card, borderRadius: 18, borderWidth: 1, borderColor: Colors.border, padding: 20, gap: 0 },
  timelineRow:         { flexDirection: "row", alignItems: "flex-start", gap: 14, position: "relative" },
  timelineDot:         { width: 14, height: 14, borderRadius: 7, backgroundColor: Colors.border, marginTop: 2, zIndex: 1 },
  timelineDotDone:     { backgroundColor: Colors.primary },
  timelineLine:        { position: "absolute", left: 6, top: 16, width: 2, height: 28, backgroundColor: Colors.border },
  timelineLineDone:    { backgroundColor: Colors.primary },
  timelineLabel:       { fontSize: 13, color: Colors.textMuted, paddingBottom: 28, fontWeight: "500" },
  timelineLabelDone:   { color: Colors.text, fontWeight: "700" },
  actions:             { gap: 10, marginTop: 4 },
  rescheduleBtn:       { backgroundColor: Colors.primaryPale, borderRadius: 16, paddingVertical: 15, alignItems: "center" },
  rescheduleBtnText:   { color: Colors.primary, fontSize: 14, fontWeight: "700" },
  cancelBtn:           { backgroundColor: Colors.errorPale, borderRadius: 16, paddingVertical: 15, alignItems: "center" },
  cancelBtnDisabled:   { opacity: 0.5 },
  cancelBtnText:       { color: Colors.error, fontSize: 14, fontWeight: "700" },
})

import { Platform } from "react-native"
