# Taita Taveta County VTC Portal (Full-Stack Portal)

Welcome to the **Taita Taveta County Vocational Training Center (VTC) Portal**. This repository contains a full-stack web application designed to modernise, simplify, and digitise the student application, registration, tracking, and administration processes for all Vocational Training Centres across Taita Taveta County.

---

## 🌟 Key Features

### 1. Public Portal (Visitor Experience)
*   **Aesthetic & Modern Homepage:** Features dynamic interactive features-scroll and comprehensive multi-step application guideline wizards.
*   **VTC Admissions Explorer:** Prospective students can browse available VTC Centres, explore courses, and check minimum requirements.
*   **Online Application Wizard:** Elegant multi-part application form with file attachments (e.g., National ID/Birth Certificates and Academic Certs).
*   **Real-Time Status Tracking:** Applicants can enter their unique Reference Number (e.g., `VTC-APP-2026-0428`) to track the progress of their admission.
*   **Public Announcements Feed:** Stay updated on county technical-education news, intakes, and event notices.

### 2. Student Portal
*   **Local Secure Sign-In:** Authenticates student accounts locally via SQLite.
*   **Course & Center Dashboards:** Tailored student center dashboard representing admission progress, active courses, enrollment categories, and target skill schedules.
*   **Dedicated Notifications Panel:** Showcases student-relevant and public announcements published by training center administrators.

### 3. Staff & Administrator Portal
*   **Dynamic Two-Factor Login:** Provides secure ERPNext/Frappe backend integration combined with temporary OTP codes dispatched via the **Tilil SMS Gateway**.
*   **Comprehensive Student Applications Processing:** Staff can view, filter, accept, reject or update documents/requirements of incoming applications.
*   **Academic Progression & Student Management:** Staff can register approved applicants by generating unique admission numbers, designating learning groups, and resetting security pins.
*   **Flexible Announcements Builder:** Advanced CMS board equipped with a Rich Text Tiptap Editor and image upload storage to push public/academic announcements.

---

## 🛠 Tech Stack & Architecture

The application is structured as a robust full-stack project utilizing a modular setup:

### Frontend (SPA Workspace)
*   **Framework:** React 18 with Vite fast-compile scaffolding and TypeScript support.
*   **State & Routing:** Standard React Router DOM for routing and elegant JWT auth contexts.
*   **Styling & UI:** Tailwind CSS, custom color utilities, fluid layout systems, and custom icons loaded via `lucide-react`.
*   **Animations:** Micro-interactions, slide transitions, and fade layouts implemented on page entries.
*   **Rich Text Editor:** Tiptap compiler workspace built into administrative forms.

### Backend (NestJS Gateways & Data Hubs)
*   **Framework:** NestJS API hosting environment with structured Modules, Controllers, Services, and Guards.
*   **Database Engine:** SQLite database synced using the latest **Prisma ORM (v7)**.
*   **External Integration (ERP):** Proxies live data objects (VTC directory, courses list, intake cycles, applications) from the County’s central **Frappe / ERPNext server** at `http://45.90.123.75:8002`.
*   **SMS Gateway Client:** Custom API integration with the **Tilil Tech SMS Gateway** to handle staff OTP codes and student confirmations in real time.
*   **File Storage:** Express Multer middleware handling secure image assets and academic document archives.

---

## 📂 Project Structure

```text
/
├── public/                       # Static public assets (logos, images)
├── src/                          # React + Vite Frontend Application
│   ├── api/                      # Client API definition proxies (announcements, applications, auth)
│   ├── auth/                     # Authorization context & student/staff protected routes
│   ├── components/               # Base UI components (Layout, Sidebar, Rich Text Editor)
│   ├── pages/                    # Frontend page templates (Public, Student, Admin panels)
│   └── App.tsx                   # Main React entry & Routing board
├── vtc-nest/                     # NestJS Backend Application
│   ├── prisma/                   # Prisma schema setup and SQLite migration models
│   ├── src/                      # NestJS service modules
│   │   ├── auth/                 # Multi-factor authentication & SMS OTP handlers
│   │   ├── announcements/        # Announcements management endpoints
│   │   ├── vtc-application/      # Application submissions and validation logic
│   │   └── prisma/               # Embedded database instantiation & configuration service
│   └── .env.example              # Backend environment parameters example
├── package.json                  # Root Monorepo configuration
└── tsconfig.json                 # Shared TS configuration file
```

---

## ⚙️ Quick Start

### 1. Prerequisites
Ensure you have **Node.js (v18+)** and **npm** installed on your workstation.

### 2. Configure Environment variables
Set up your environment parameters by copying `.env.example` in both target directories:

```bash
# In Root
cp .env.example .env

# In NestJS Backend
cp .env.example vtc-nest/.env
```

Ensure your `.env` contains:
```env
FRAPPE_BASE_URL=http://45.90.123.75:8002
FRAPPE_API_KEY=your_frappe_api_key
FRAPPE_API_SECRET=your_frappe_api_secret
JWT_SECRET=change-me-in-production-use-a-long-random-string
CORS_ORIGIN=*
TILILI_API_KEY=your_tilil_api_key
TILILI_SENDER_ID=T-TAVETAGOV
DATABASE_URL=file:./data/vtc_local.db
```

### 3. Install Dependencies
Install all package dependencies in the workspace:
```bash
npm install
```

### 4. Setup local Database Schema
Run Prisma database sync to create and update the local database:
```bash
npx prisma db push
```

### 5. Launch the Development Environment
Run both compiler setups concurrently using:
```bash
npm run dev
```

*   **Vite Dev Server** launches at: `http://localhost:3000`
*   **NestJS App Server** starts at: `http://localhost:5000/api`

---

## 🎨 Design Guidelines & Aesthetics
The portal implements a beautiful theme built for accessibility and high professional standards:
*   **Color Tone:** Structured around standard high-contrast off-whites and soft charcoal backgrounds complemented by county-gold and ocean-blue brand accents.
*   **Typography:** Elegant pairing using "Inter" for readable UI text and technical labels formatted with "JetBrains Mono".
*   **Interactions:** Hover micro-triggers, seamless sliding side drawers, and clean interactive feedback.
