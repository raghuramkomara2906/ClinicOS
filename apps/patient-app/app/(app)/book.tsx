import { useState, useEffect } from "react"
import {
  View, Text, TouchableOpacity, StyleSheet, SafeAreaView,
  ActivityIndicator, Alert, ScrollView, TextInput,
} from "react-native"
import { router } from "expo-router"
import { fetchClinics, fetchDoctors, fetchSlots, bookAppointment } from "@/services/api"
import type { Clinic, Doctor, Slot } from "@/services/api"
import { Colors } from "@/constants/theme"

type Step = "clinic" | "doctor" | "slot" | "confirm"

function addDays(base: Date, n: number) {
  const d = new Date(base); d.setDate(d.getDate() + n); return d
}
function toISO(d: Date) { return d.toISOString().split("T")[0] }
function formatTime(t: string) {
  const [h, m] = t.split(":").map(Number)
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`
}

const STEPS: Step[] = ["clinic", "doctor", "slot", "confirm"]
const STEP_LABELS = ["Clinic", "Doctor", "Slot", "Confirm"]

export default function BookScreen() {
  const [step, setStep] = useState<Step>("clinic")

  const [clinics, setClinics] = useState<Clinic[]>([])
  const [doctors, setDoctors] = useState<Doctor[]>([])
  const [slots, setSlots] = useState<Slot[]>([])

  const [selectedClinic, setSelectedClinic] = useState<Clinic | null>(null)
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null | "any">(null)
  const [selectedDate, setSelectedDate] = useState(toISO(new Date()))
  const [selectedSlot, setSelectedSlot] = useState<Slot | null>(null)
  const [complaint, setComplaint] = useState("")

  const [loading, setLoading] = useState(false)
  const [booking, setBooking] = useState(false)

  const today = new Date()
  const dates = Array.from({ length: 14 }, (_, i) => addDays(today, i))

  // Load clinics on mount
  useEffect(() => {
    setLoading(true)
    fetchClinics()
      .then(setClinics)
      .catch(() => Alert.alert("Error", "Could not load clinics"))
      .finally(() => setLoading(false))
  }, [])

  // Load doctors when clinic selected
  useEffect(() => {
    if (!selectedClinic) return
    fetchDoctors(selectedClinic.id).then(setDoctors).catch(() => setDoctors([]))
  }, [selectedClinic])

  // Load slots when clinic, doctor, or date changes
  useEffect(() => {
    if (!selectedClinic || selectedDoctor === null) return
    setSelectedSlot(null)
    setLoading(true)
    fetchSlots(
      selectedClinic.id,
      selectedDate,
      selectedDoctor === "any" ? undefined : selectedDoctor?.id
    )
      .then(setSlots)
      .catch(() => setSlots([]))
      .finally(() => setLoading(false))
  }, [selectedClinic, selectedDoctor, selectedDate])

  function goBack() {
    const idx = STEPS.indexOf(step)
    if (idx > 0) setStep(STEPS[idx - 1])
    else router.back()
  }

  async function handleConfirm() {
    if (!selectedSlot) return
    setBooking(true)
    try {
      await bookAppointment(selectedSlot.id, complaint)
      Alert.alert(
        "Appointment Confirmed! 🎉",
        `${selectedClinic?.name}\n${selectedDate} at ${formatTime(selectedSlot.slot_time)}${selectedDoctor && selectedDoctor !== "any" ? `\nDr. ${selectedDoctor.full_name}` : ""}`,
        [{ text: "View Appointments", onPress: () => router.replace("/(app)/") }]
      )
    } catch (err: any) {
      Alert.alert("Booking failed", err.message)
    } finally {
      setBooking(false)
    }
  }

  const stepIdx = STEPS.indexOf(step)

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={goBack} style={styles.backBtn}>
          <Text style={styles.backArrow}>←</Text>
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Book Appointment</Text>
          <Text style={styles.headerSub}>Step {stepIdx + 1} of {STEPS.length} — {STEP_LABELS[stepIdx]}</Text>
        </View>
        <View style={{ width: 36 }} />
      </View>

      {/* Progress bar */}
      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${((stepIdx + 1) / STEPS.length) * 100}%` as any }]} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* ─── STEP 1: CLINIC ─── */}
        {step === "clinic" && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Select Clinic</Text>
            <Text style={styles.sectionSub}>Choose the clinic you'd like to visit</Text>
            {loading ? (
              <ActivityIndicator color={Colors.primary} style={{ marginTop: 32 }} />
            ) : clinics.length === 0 ? (
              <View style={styles.empty}>
                <Text style={styles.emptyIcon}>🏥</Text>
                <Text style={styles.emptyText}>No clinics available</Text>
              </View>
            ) : (
              <View style={styles.listGap}>
                {clinics.map((c) => (
                  <TouchableOpacity
                    key={c.id}
                    style={[styles.listCard, selectedClinic?.id === c.id && styles.listCardActive]}
                    onPress={() => { setSelectedClinic(c); setStep("doctor") }}
                    activeOpacity={0.8}
                  >
                    <View style={[styles.listIcon, { backgroundColor: Colors.primaryPale }]}>
                      <Text style={{ fontSize: 22 }}>🏥</Text>
                    </View>
                    <View style={styles.listBody}>
                      <Text style={[styles.listTitle, selectedClinic?.id === c.id && styles.listTitleActive]}>{c.name}</Text>
                      {c.address && <Text style={styles.listSub} numberOfLines={1}>📍 {c.address}</Text>}
                      {c.phone && <Text style={styles.listSub}>📞 {c.phone}</Text>}
                    </View>
                    <Text style={[styles.listArrow, selectedClinic?.id === c.id && { color: Colors.primary }]}>›</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>
        )}

        {/* ─── STEP 2: DOCTOR ─── */}
        {step === "doctor" && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Select Doctor</Text>
            <Text style={styles.sectionSub}>Choose a specific doctor or see all available slots</Text>
            <View style={styles.listGap}>
              {/* Any doctor option */}
              <TouchableOpacity
                style={[styles.listCard, selectedDoctor === "any" && styles.listCardActive]}
                onPress={() => { setSelectedDoctor("any"); setStep("slot") }}
                activeOpacity={0.8}
              >
                <View style={[styles.listIcon, { backgroundColor: Colors.successPale }]}>
                  <Text style={{ fontSize: 22 }}>👥</Text>
                </View>
                <View style={styles.listBody}>
                  <Text style={[styles.listTitle, selectedDoctor === "any" && styles.listTitleActive]}>Any Available Doctor</Text>
                  <Text style={styles.listSub}>Show all open slots</Text>
                </View>
                <Text style={[styles.listArrow, selectedDoctor === "any" && { color: Colors.primary }]}>›</Text>
              </TouchableOpacity>

              {doctors.map((d) => (
                <TouchableOpacity
                  key={d.id}
                  style={[styles.listCard, (selectedDoctor as Doctor)?.id === d.id && styles.listCardActive]}
                  onPress={() => { setSelectedDoctor(d); setStep("slot") }}
                  activeOpacity={0.8}
                >
                  <View style={styles.avatarCircle}>
                    <Text style={styles.avatarText}>{d.full_name.split(" ").map(w => w[0]).slice(0, 2).join("").toUpperCase()}</Text>
                  </View>
                  <View style={styles.listBody}>
                    <Text style={[styles.listTitle, (selectedDoctor as Doctor)?.id === d.id && styles.listTitleActive]}>
                      Dr. {d.full_name}
                    </Text>
                    <Text style={styles.listSub}>{selectedClinic?.name}</Text>
                  </View>
                  <Text style={[styles.listArrow, (selectedDoctor as Doctor)?.id === d.id && { color: Colors.primary }]}>›</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {/* ─── STEP 3: DATE & SLOT ─── */}
        {step === "slot" && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Select Date & Time</Text>
            <Text style={styles.sectionSub}>Mon–Fri, 15-minute slots</Text>

            {/* Date strip */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.dateScroll}>
              {dates.map((d) => {
                const iso = toISO(d)
                const isWeekend = [0, 6].includes(d.getDay())
                const active = iso === selectedDate
                return (
                  <TouchableOpacity
                    key={iso}
                    style={[styles.dateChip, active && styles.dateChipActive, isWeekend && styles.dateChipDisabled]}
                    onPress={() => !isWeekend && setSelectedDate(iso)}
                    activeOpacity={isWeekend ? 1 : 0.8}
                  >
                    <Text style={[styles.dateDay, active && styles.dateTxtActive, isWeekend && styles.dateTxtDisabled]}>
                      {d.toLocaleString("default", { weekday: "short" }).toUpperCase()}
                    </Text>
                    <Text style={[styles.dateNum, active && styles.dateTxtActive, isWeekend && styles.dateTxtDisabled]}>
                      {d.getDate()}
                    </Text>
                    <Text style={[styles.dateMon, active && styles.dateTxtActive, isWeekend && styles.dateTxtDisabled]}>
                      {d.toLocaleString("default", { month: "short" }).toUpperCase()}
                    </Text>
                  </TouchableOpacity>
                )
              })}
            </ScrollView>

            <Text style={styles.slotsLabel}>
              {loading ? "Loading slots…" : `${slots.length} slots available`}
            </Text>

            {loading ? (
              <ActivityIndicator color={Colors.primary} style={{ marginVertical: 24 }} />
            ) : slots.length === 0 ? (
              <View style={styles.empty}>
                <Text style={styles.emptyIcon}>😔</Text>
                <Text style={styles.emptyText}>No slots on this date</Text>
                <Text style={styles.emptySub}>Try another day</Text>
              </View>
            ) : (
              <View style={styles.slotsGrid}>
                {slots.map((slot) => {
                  const active = selectedSlot?.id === slot.id
                  return (
                    <TouchableOpacity
                      key={slot.id}
                      style={[styles.slotChip, active && styles.slotChipActive]}
                      onPress={() => setSelectedSlot(slot)}
                      activeOpacity={0.8}
                    >
                      <Text style={[styles.slotTime, active && styles.slotTimeTxt]}>{formatTime(slot.slot_time)}</Text>
                      {slot.doctor_name && (
                        <Text style={[styles.slotDoc, active && styles.slotDocTxt]} numberOfLines={1}>
                          Dr. {slot.doctor_name.split(" ").slice(-1)[0]}
                        </Text>
                      )}
                    </TouchableOpacity>
                  )
                })}
              </View>
            )}

          </View>
        )}

        {/* ─── STEP 4: CONFIRM ─── */}
        {step === "confirm" && selectedSlot && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Confirm Booking</Text>
            <Text style={styles.sectionSub}>Review your appointment details</Text>

            {/* Summary card */}
            <View style={styles.summaryCard}>
              <SummaryRow icon="🏥" label="Clinic" value={selectedClinic?.name ?? ""} />
              <SummaryRow
                icon="👨‍⚕️"
                label="Doctor"
                value={
                  selectedDoctor === "any"
                    ? "Any available doctor"
                    : `Dr. ${(selectedDoctor as Doctor)?.full_name}`
                }
              />
              <SummaryRow icon="📅" label="Date" value={new Date(selectedDate + "T00:00:00").toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })} />
              <SummaryRow icon="🕐" label="Time" value={formatTime(selectedSlot.slot_time)} />
            </View>

            {/* Reason */}
            <Text style={styles.reasonLabel}>REASON FOR VISIT</Text>
            <TextInput
              style={styles.reasonInput}
              value={complaint}
              onChangeText={setComplaint}
              placeholder="Describe your symptoms or reason for visit (optional)…"
              placeholderTextColor={Colors.textMuted}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />

            <TouchableOpacity
              style={[styles.confirmBtn, booking && styles.confirmBtnDisabled]}
              onPress={handleConfirm}
              disabled={booking}
              activeOpacity={0.85}
            >
              {booking
                ? <ActivityIndicator color="#fff" />
                : <Text style={styles.confirmBtnText}>Confirm Appointment</Text>
              }
            </TouchableOpacity>

            <Text style={styles.confirmNote}>
              By confirming, you agree that our team may contact you to confirm availability.
            </Text>
          </View>
        )}

        <View style={{ height: step === "slot" ? 100 : 40 }} />
      </ScrollView>

      {/* Sticky Continue button — only visible on slot step when a slot is selected */}
      {step === "slot" && selectedSlot && (
        <View style={styles.stickyFooter}>
          <TouchableOpacity
            style={styles.nextBtn}
            onPress={() => setStep("confirm")}
            activeOpacity={0.85}
          >
            <Text style={styles.nextBtnText}>Continue  →  {formatTime(selectedSlot.slot_time)}</Text>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  )
}

function SummaryRow({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <View style={styles.summaryRow}>
      <Text style={styles.summaryIcon}>{icon}</Text>
      <View style={styles.summaryBody}>
        <Text style={styles.summaryLabel}>{label}</Text>
        <Text style={styles.summaryValue}>{value}</Text>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  safe:              { flex: 1, backgroundColor: Colors.bg },
  header:            { backgroundColor: Colors.primary, flexDirection: "row", alignItems: "center", paddingTop: 16, paddingBottom: 20, paddingHorizontal: 16, gap: 8 },
  backBtn:           { width: 36, height: 36, borderRadius: 18, backgroundColor: "rgba(255,255,255,0.2)", alignItems: "center", justifyContent: "center" },
  backArrow:         { color: "#fff", fontSize: 20, fontWeight: "700" },
  headerCenter:      { flex: 1, alignItems: "center" },
  headerTitle:       { fontSize: 16, fontWeight: "800", color: "#fff" },
  headerSub:         { fontSize: 10, color: "rgba(255,255,255,0.75)", marginTop: 1 },
  progressTrack:     { height: 3, backgroundColor: Colors.border },
  progressFill:      { height: 3, backgroundColor: Colors.primary },
  scroll:            { padding: 20 },
  section:           { gap: 12 },
  sectionTitle:      { fontSize: 20, fontWeight: "800", color: Colors.text },
  sectionSub:        { fontSize: 13, color: Colors.textSecondary, marginBottom: 4 },
  listGap:           { gap: 10 },
  listCard:          { backgroundColor: Colors.card, borderRadius: 18, borderWidth: 1.5, borderColor: Colors.border, padding: 16, flexDirection: "row", alignItems: "center", gap: 14 },
  listCardActive:    { borderColor: Colors.primary, backgroundColor: Colors.primaryPale },
  listIcon:          { width: 48, height: 48, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  listBody:          { flex: 1, gap: 2 },
  listTitle:         { fontSize: 15, fontWeight: "700", color: Colors.text },
  listTitleActive:   { color: Colors.primary },
  listSub:           { fontSize: 12, color: Colors.textSecondary },
  listArrow:         { fontSize: 24, color: Colors.textMuted },
  avatarCircle:      { width: 48, height: 48, borderRadius: 24, backgroundColor: Colors.primary, alignItems: "center", justifyContent: "center" },
  avatarText:        { color: "#fff", fontSize: 16, fontWeight: "800" },
  dateScroll:        { marginHorizontal: -4 },
  dateChip:          { width: 58, borderRadius: 16, paddingVertical: 10, alignItems: "center", marginHorizontal: 4, backgroundColor: Colors.card, borderWidth: 1.5, borderColor: Colors.border },
  dateChipActive:    { backgroundColor: Colors.primary, borderColor: Colors.primary },
  dateChipDisabled:  { opacity: 0.35 },
  dateDay:           { fontSize: 8, fontWeight: "700", color: Colors.textMuted, letterSpacing: 0.5 },
  dateNum:           { fontSize: 19, fontWeight: "800", color: Colors.text, marginVertical: 2 },
  dateMon:           { fontSize: 8, fontWeight: "700", color: Colors.textMuted },
  dateTxtActive:     { color: "#fff" },
  dateTxtDisabled:   { color: Colors.textMuted },
  slotsLabel:        { fontSize: 10, fontWeight: "700", color: Colors.textMuted, letterSpacing: 1, marginTop: 8 },
  slotsGrid:         { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  slotChip:          { width: "30%", borderRadius: 14, paddingVertical: 12, paddingHorizontal: 6, alignItems: "center", backgroundColor: Colors.card, borderWidth: 1.5, borderColor: Colors.border },
  slotChipActive:    { backgroundColor: Colors.primary, borderColor: Colors.primary },
  slotTime:          { fontSize: 12, fontWeight: "700", color: Colors.text },
  slotTimeTxt:       { color: "#fff" },
  slotDoc:           { fontSize: 9, color: Colors.textMuted, marginTop: 2 },
  slotDocTxt:        { color: "rgba(255,255,255,0.8)" },
  stickyFooter:      { position: "absolute", bottom: 0, left: 0, right: 0, backgroundColor: Colors.bg, borderTopWidth: 1, borderTopColor: Colors.border, paddingHorizontal: 20, paddingTop: 12, paddingBottom: 24 },
  nextBtn:           { backgroundColor: Colors.primary, borderRadius: 16, paddingVertical: 15, alignItems: "center" },
  nextBtnText:       { color: "#fff", fontSize: 14, fontWeight: "800" },
  empty:             { alignItems: "center", paddingVertical: 32 },
  emptyIcon:         { fontSize: 36, marginBottom: 8 },
  emptyText:         { fontSize: 14, fontWeight: "700", color: Colors.text },
  emptySub:          { fontSize: 12, color: Colors.textSecondary, marginTop: 4 },
  summaryCard:       { backgroundColor: Colors.card, borderRadius: 18, borderWidth: 1, borderColor: Colors.border, overflow: "hidden" },
  summaryRow:        { flexDirection: "row", alignItems: "flex-start", gap: 12, padding: 14, borderBottomWidth: 1, borderBottomColor: Colors.border },
  summaryIcon:       { fontSize: 20, marginTop: 1 },
  summaryBody:       { flex: 1 },
  summaryLabel:      { fontSize: 10, fontWeight: "700", color: Colors.textMuted, letterSpacing: 0.8 },
  summaryValue:      { fontSize: 14, fontWeight: "700", color: Colors.text, marginTop: 2 },
  reasonLabel:       { fontSize: 10, fontWeight: "700", color: Colors.textMuted, letterSpacing: 1.2 },
  reasonInput:       { backgroundColor: Colors.card, borderWidth: 1.5, borderColor: Colors.border, borderRadius: 16, padding: 16, fontSize: 14, color: Colors.text, minHeight: 100 },
  confirmBtn:        { backgroundColor: Colors.primary, borderRadius: 18, paddingVertical: 16, alignItems: "center", marginTop: 8 },
  confirmBtnDisabled:{ opacity: 0.5 },
  confirmBtnText:    { color: "#fff", fontSize: 15, fontWeight: "800" },
  confirmNote:       { fontSize: 11, color: Colors.textMuted, textAlign: "center", marginTop: 12, lineHeight: 16 },
})
