<div align="center">

<br/>

```
 ██████╗██╗     ██╗███╗   ██╗██╗ ██████╗ ██████╗ ███████╗
██╔════╝██║     ██║████╗  ██║██║██╔════╝██╔═══██╗██╔════╝
██║     ██║     ██║██╔██╗ ██║██║██║     ██║   ██║███████╗
██║     ██║     ██║██║╚██╗██║██║██║     ██║   ██║╚════██║
╚██████╗███████╗██║██║ ╚████║██║╚██████╗╚██████╔╝███████║
 ╚═════╝╚══════╝╚═╝╚═╝  ╚═══╝╚═╝ ╚═════╝ ╚═════╝ ╚══════╝
```

### **The Modern Clinic Operating System**
*Digitizing small clinics. Empowering doctors. Connecting patients.*

<br/>

[![Status](https://img.shields.io/badge/Status-In%20Development-0D9488?style=for-the-badge)](#)
[![Version](https://img.shields.io/badge/Version-1.0.0--alpha-5EEAD4?style=for-the-badge)](#)
[![Market](https://img.shields.io/badge/Market-India%20%F0%9F%87%AE%F0%9F%87%B3-0D9488?style=for-the-badge)](#)
[![Model](https://img.shields.io/badge/Model-B2B2C%20SaaS-5EEAD4?style=for-the-badge)](#)
[![License](https://img.shields.io/badge/License-Proprietary-gray?style=for-the-badge)](#)

<br/>

> **Built solo. Designed for India's 1.5 million independent clinics.**
> A multi-tenant healthcare SaaS platform that gives every small clinic
> a professional management system, a branded web presence,
> and their patients a mobile app — all in one product.

<br/>

---

</div>

## 📋 Table of Contents

- [📋 Table of Contents](#-table-of-contents)
- [🔴 The Problem](#-the-problem)
- [✅ The Solution](#-the-solution)
- [📦 Product Suite](#-product-suite)
  - [🖥️ 1. Clinic Management Web App](#️-1-clinic-management-web-app)
  - [📱 2. ClinicOS Patient Mobile App](#-2-clinicos-patient-mobile-app)
  - [🌐 3. Public Clinic Website](#-3-public-clinic-website)
  - [⚙️ 4. Platform Admin Dashboard](#️-4-platform-admin-dashboard)
- [🎯 Who It's For](#-who-its-for)
- [🚀 Core Features](#-core-features)
  - [For Clinics](#for-clinics)
  - [For Patients *(Mobile App)*](#for-patients-mobile-app)
- [🏗️ Architecture](#️-architecture)
  - [Multi-Tenant Design](#multi-tenant-design)
  - [System Overview](#system-overview)
  - [Note Locking Architecture](#note-locking-architecture)
- [🛠 Tech Stack](#-tech-stack)
- [💰 Business Model](#-business-model)
- [🗺 Development Roadmap](#-development-roadmap)
- [🔐 System Design Highlights](#-system-design-highlights)
  - [Security by Design](#security-by-design)
  - [Compliance Direction](#compliance-direction)
  - [AI Safety](#ai-safety)
- [📊 Project Status](#-project-status)
- [👤 Author](#-author)

---

## 🔴 The Problem

India has over **1.5 million independent clinics**. Most of them still run on:

- 📋 Paper-based patient records and handwritten prescriptions
- 📞 WhatsApp groups and phone calls for appointment booking
- 🗂 Zero structured documentation of clinical visits
- 👤 No digital identity — no website, no online presence
- 💸 Enterprise EMR software priced for hospitals, not 2-doctor practices
- 🤐 Patients who leave a visit with no record of what happened

Existing platforms like **Practo Ray**, **HealthPlix**, and **Clinicea** address parts of this — but none of them serve as a true end-to-end operating system for an independent clinic. They're either too expensive, too complex, or too narrowly focused on billing or EMR digitization alone.

**The gap is real. The market is massive. The timing is right.**

---

## ✅ The Solution

**ClinicOS** is a **B2B2C SaaS platform** built specifically for small and growing clinics in India.

```
  ClinicOS Platform
         │
         │  sells to
         ▼
  🏥  Clinic  (B2B Client / Tenant)
         │
         │  serves
         ▼
  🧑‍⚕️  Patient  (End User / Consumer)
```

ClinicOS gives **clinics** a powerful management system to run their operations, and gives their **patients** a mobile app to book appointments, track their visit in real time, and read their treatment summary — all connected, all transparent.

The clinic is the customer. The patient is the beneficiary. ClinicOS is the operating layer in between.

---

## 📦 Product Suite

ClinicOS ships as three interconnected products:

### 🖥️ 1. Clinic Management Web App
> *The internal command center for the clinic*

A full-featured web application used by clinic staff daily. Covers patient registration, appointment scheduling, real-time visit queues, nurse vitals intake, doctor consultation workflows, and clinical note management — all in one interface.

**Users:** Admin · Doctor · Nurse · Receptionist

---

### 📱 2. ClinicOS Patient Mobile App
> *One app. Every clinic. Every visit.*

A single React Native mobile application published on the App Store and Play Store. Patients log in with their phone number, see the clinics they're registered at, book appointments, track their live queue position, and access their complete visit history and treatment summaries.

**Users:** Patients

The app is **clinic-branded** — each clinic's logo, name, and colors are displayed within the app, so patients feel the experience belongs to their doctor, not a third-party platform.

---

### 🌐 3. Public Clinic Website
> *Every clinic deserves a digital identity*

Each clinic on ClinicOS receives a branded public website at their own subdomain (`drsharma.clinicos.in`). The site showcases the clinic's services, doctor profiles, operating hours, and links patients to the mobile app for booking. No code required — fully managed through the clinic settings dashboard.

---

### ⚙️ 4. Platform Admin Dashboard
> *Tenant management and system health for the platform owner*

Internal tooling for managing clinic onboarding, monitoring tenant health, and tracking platform-level usage and billing.

---

## 🎯 Who It's For

| Segment | Description |
|---|---|
| **Primary** | Independent specialty clinics (dermatology, orthopaedics, gynaecology, paediatrics, ENT) |
| **Primary** | 1–10 doctor practices in Tier 1 and Tier 2 Indian cities |
| **Secondary** | Growing urban healthcare centres looking for a scalable OS |
| **Future** | Multi-branch clinic chains, diagnostic centres, telemedicine providers |

---

## 🚀 Core Features

### For Clinics

<table>
<tr>
<td width="50%">

**Patient Management**
- Structured patient registration with unique clinic-scoped IDs
- Search by name, phone, or patient ID
- Complete chronological visit history per patient
- Full audit trail on all record edits

</td>
<td width="50%">

**Appointment Scheduling**
- Staff and patient-initiated booking
- Doctor-wise availability configuration
- Double-booking prevention
- State machine: Scheduled → Checked In → In Progress → Completed
- Push notification reminders

</td>
</tr>
<tr>
<td width="50%">

**Visit Queue & Nurse Intake**
- Real-time queue per doctor
- Nurse vitals intake: Height, Weight, BMI, BP, HR, Temp, SpO2, Chief Complaint
- Auto-association of vitals to the active visit
- Doctor notified when patient is ready

</td>
<td width="50%">

**Doctor Consultation**
- SOAP note editor (Subjective, Objective, Assessment, Plan)
- ICD-10 diagnosis code search (type-ahead)
- Structured prescription entry: Medicine · Dosage · Frequency · Duration · Route
- Follow-up instructions
- Full visit history and prior notes in sidebar

</td>
</tr>
<tr>
<td width="50%">

**Clinical Note Lifecycle**
- Draft → Finalized (locked) → Amendment / Addendum
- AI notes always produce drafts — never auto-finalized
- Amendment creates versioned record with audit trail
- Original notes never overwritten or deleted

</td>
<td width="50%">

**AI-Assisted Documentation** *(AI Tier)*
- SOAP note generation from vitals + chief complaint
- Pluggable provider: Mock → OpenAI → Claude → Azure OpenAI
- Patient-friendly visit summary generation
- Usage tracking per tenant for billing

</td>
</tr>
</table>

### For Patients *(Mobile App)*

- 📅 **Book appointments** directly from the app — select doctor, date, and time slot
- 🔢 **Live queue position** — know exactly where you are in line after check-in
- 📋 **Visit summaries** — plain language: what was found, what was prescribed, what to do next
- 💊 **Structured prescriptions** — medicine, dosage, frequency, duration in a clean readable format
- 🔔 **Push notifications** — appointment confirmation, 24-hour reminder, 1-hour reminder, summary ready
- 🏥 **Multi-clinic support** — registered at multiple clinics? Switch between them in one tap

---

## 🏗️ Architecture

### Multi-Tenant Design

ClinicOS follows a **Salesforce-style shared-infrastructure, isolated-data** multi-tenancy model.

```
┌─────────────────────────────────────────────────┐
│              Shared Infrastructure               │
│                                                  │
│  ┌──────────────┐  ┌──────────────┐  ┌────────┐ │
│  │  Clinic A    │  │  Clinic B    │  │  ...   │ │
│  │  clinic_id=1 │  │  clinic_id=2 │  │        │ │
│  │              │  │              │  │        │ │
│  │  patients    │  │  patients    │  │        │ │
│  │  visits      │  │  visits      │  │        │ │
│  │  notes       │  │  notes       │  │        │ │
│  └──────────────┘  └──────────────┘  └────────┘ │
│                                                  │
│  Isolation enforced at:                          │
│  → Application layer (clinic_id on every query)  │
│  → Database layer (PostgreSQL Row Level Security) │
└─────────────────────────────────────────────────┘
```

### System Overview

```
┌─────────────────┐     ┌─────────────────┐
│  Clinic Web App │     │  Patient Mobile  │
│   (Next.js)     │     │  App (React      │
│                 │     │  Native)         │
└────────┬────────┘     └────────┬────────┘
         │                       │
         └──────────┬────────────┘
                    │  HTTPS / REST API
                    ▼
         ┌──────────────────────┐
         │   Next.js API Routes │
         │   (Primary Backend)  │
         └──────────┬───────────┘
                    │
          ┌─────────┴──────────┐
          │                    │
          ▼                    ▼
┌──────────────────┐  ┌────────────────────┐
│   PostgreSQL     │  │  Python FastAPI     │
│   (Supabase MVP  │  │  (AI Microservice)  │
│   → AWS Aurora   │  │                    │
│   Production)    │  │  Mock → OpenAI     │
│                  │  │  → Claude → Azure  │
└──────────────────┘  └────────────────────┘
```

### Note Locking Architecture

Medical notes are **legal records**. ClinicOS treats them as immutable once finalized.

```
  Doctor opens visit
         │
         ▼
  ┌─────────────┐
  │    DRAFT    │  ← Editable · AI generation allowed · Not visible to patient
  └──────┬──────┘
         │  Doctor clicks "Finalize Note"
         ▼
  ┌─────────────┐
  │  FINALIZED  │  ← Immutable · Visible to patient · Legal record
  └──────┬──────┘
         │
    ┌────┴─────┐
    │          │
    ▼          ▼
┌────────┐  ┌──────────┐
│AMENDED │  │ADDENDUM  │
│New ver.│  │Appended  │
│Original│  │Original  │
│preserved│ │unchanged │
└────────┘  └──────────┘
```

---

## 🛠 Tech Stack

| Layer | Technology | Rationale |
|---|---|---|
| **Web Frontend** | Next.js 16 (App Router) + TypeScript | SSR, performance, full-stack capability |
| **Styling** | Tailwind CSS | Rapid UI development, consistent design system |
| **Mobile App** | React Native | Single codebase for iOS + Android |
| **Backend API** | Next.js API Routes | Collocated with frontend, reduces infra complexity |
| **AI Microservice** | Python FastAPI | Async, lightweight, ideal for LLM I/O |
| **Database (MVP)** | PostgreSQL via Supabase | Managed, built-in RLS, fast to start |
| **Database (Prod)** | AWS Aurora PostgreSQL | HIPAA-eligible, scalable, automated backups |
| **AI Providers** | Mock → OpenAI → Claude → Azure OpenAI | Pluggable abstraction, no vendor lock-in |
| **Frontend Deploy** | Vercel | Zero-config deployment, Edge Network |
| **AI Backend Deploy** | Render / Fly.io | Lightweight container deployment |
| **Production Infra** | AWS (RDS, KMS, VPC, CloudWatch) | HIPAA-aligned, enterprise-grade |

---

## 💰 Business Model

| Tier | Includes | Target |
|---|---|---|
| **Starter** | Clinic management · Appointments · Patient mobile app · Visit workflows · Nurse intake | Solo practitioners · 1–3 doctor practices |
| **Growth + AI** | Everything in Starter + AI SOAP notes · Patient summaries · Multilingual communication | Established clinics reducing documentation burden |
| **Enterprise** | Multi-branch management · Advanced analytics · Workflow automation · SLA support | Healthcare chains · Diagnostic centre networks |

AI features are billed as an **add-on layer** — keeping the base platform affordable for price-sensitive small clinics while generating premium recurring revenue as clinics scale.

---

## 🗺 Development Roadmap

```
Phase 1 — Core MVP                          [Current]
├── Patient registration & management
├── Appointment scheduling (staff + patient)
├── Real-time visit queue
├── Nurse vitals intake
├── Doctor consultation & SOAP notes
├── Note locking (Draft → Finalized)
├── ICD-10 diagnosis search
├── Structured prescription entry
├── Patient mobile app (React Native)
│   ├── OTP-based login
│   ├── Appointment booking
│   ├── Live queue position
│   └── Visit summaries
└── Clinic admin settings & staff management

Phase 2 — AI & Communications              [Month 3–4]
├── Live LLM integration (OpenAI / Claude)
├── AI-assisted SOAP note generation
├── Patient-friendly summary generation
├── Note amendments & addendums
├── WhatsApp Business API notifications
└── Patient self-cancel / reschedule

Phase 3 — Branding & Customization         [Month 5–6]
├── Public clinic websites (per subdomain)
├── Clinic branding (logo, colors, content)
├── Multilingual patient summaries
├── Workflow customization per specialty
├── Analytics dashboard v2
└── Full audit trail UI + compliance export

Phase 4 — Production Scaling               [Month 7–9]
├── AWS Aurora PostgreSQL migration
├── HIPAA-aligned security hardening
├── KMS encryption + VPC + audit logging
├── Multi-branch clinic chain support
├── Performance optimization at scale
└── Mobile app — native feature expansion
```

---

## 🔐 System Design Highlights

### Security by Design
- All data scoped to `clinic_id` at application and database layers
- PostgreSQL Row Level Security (RLS) as second line of defence
- JWT authentication with short expiry + refresh token rotation
- OTPs expire in 5 minutes and are single-use
- Full audit log on every create, update, delete, and view event on clinical data

### Compliance Direction
- Architecture targets HIPAA-aligned deployment from day one
- AWS HIPAA-eligible services for all production data storage
- Immutable audit logs — no application-level delete path exists
- Medical notes treated as append-only legal records

### AI Safety
- AI output is always `draft` — no auto-finalization path exists
- Doctor must review, edit if needed, and explicitly finalize
- Every AI generation logged: provider, token count, outcome (accepted / edited / discarded)
- AI layer is fully optional — the platform runs completely without it

---

## 📊 Project Status

| Component | Status |
|---|---|
| Requirements Specification (SRS) | ✅ Complete — v2.0 |
| System Architecture | ✅ Complete |
| Database Schema + Migrations | ✅ Complete |
| API Routes (visits, vitals, notes, slots) | ✅ Complete |
| Clinic Management Web App | ✅ Built — Staff queues, scheduling, patient management |
| Patient Mobile App (React Native) | ✅ Built — Booking wizard, live status, visit history |
| AI Microservice (FastAPI) | ✅ Built — SOAP note generation via Claude/OpenAI |
| Public Clinic Website | ✅ Built — Per-clinic branded landing page |
| Slot-Based Appointment Booking | ✅ Built — Mon–Fri slots, atomic booking, Check In flow |
| Platform Admin Dashboard | 🔄 In Progress |
| Push Notifications | 🔲 Planned — Phase 2 |
| Multi-branch Support | 🔲 Planned — Phase 4 |

---

## 👤 Author

**Raghu Ram Komara**
MS Artificial Intelligence & Business Analytics — University of South Florida (GPA 3.83)
Salesforce Certified Administrator · Platform Developer I · AI Associate

📍 Tampa, FL / India
🔗 [GitHub](https://github.com/raghuramkomara2906)

> *ClinicOS is being built as a production-grade, founder-led SaaS product — not a prototype or academic exercise.
> Every architectural decision reflects real-world constraints of scaling healthcare software in a price-sensitive market.*

---

<div align="center">

<br/>

**ClinicOS** — *Making every clinic visit simpler, faster, and fully transparent.*

<br/>

![Made with](https://img.shields.io/badge/Made%20with-Next.js%20%7C%20React%20Native%20%7C%20FastAPI%20%7C%20PostgreSQL-0D9488?style=for-the-badge)

<br/>

*© 2026 Raghu Ram Komara. All rights reserved.*

</div>