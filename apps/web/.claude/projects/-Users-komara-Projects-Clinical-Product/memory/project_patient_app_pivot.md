---
name: project-patient-app-pivot
description: SRS change — patient portal replaced by React Native mobile app; slot-based booking, push notifications, cancel/reschedule in v1
metadata:
  type: project
---

Patient Portal web UI is replaced by a React Native mobile app (iOS + Android) as the primary patient interaction channel.

Key changes decided (2026-05-17):
- All FR-PP-* requirements now target the mobile app, not the web portal
- Appointment booking upgrades from request-based to confirmed self-booking — clinic controls available slots, patient picks and confirms
- OQ-01 (cancel/reschedule) is now v1 scope (was v2)
- Public clinic website becomes secondary — links to app download only
- Notifications shift to push notifications (Expo/Firebase); WhatsApp stays v2

**Why:** Dedicated mobile app makes cancel/reschedule natural v1 features, enables push notifications (more effective than SMS/email in India), and gives patients a better experience than a browser portal.

**How to apply:**
- The web portal pages (`/portal/*`) and portal components are now low priority — do not invest further in them
- Plan a new `apps/patient-app` workspace package using Expo (React Native)
- The existing REST API (`/api/visits`, `/api/appointments`, etc.) will be consumed by the mobile app — keep it auth-token friendly (Bearer tokens, not cookies)
- DB needs a `clinic_slots` or `availability` table for slot-based booking
- Push notification infrastructure needed (Expo Notifications + FCM/APNs)
