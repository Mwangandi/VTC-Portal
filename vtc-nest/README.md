# VTC Portal Backend (NestJS Engine)

This directory houses the robust **NestJS Backend Engine** for the **Taita Taveta County VTC Portal**. It functions as a secure, high-performance API gateway and local data layer that orchestrates endpoints between the React frontend, the County's central **Frappe/ERPNext system**, and a fast **SQLite database** using the Prisma ORM.

---

## 🛠 Key Backend Responsibilities

### 1. Unified API Gateway Client
*   **Frappe ERP Integration:** Proxies real-time county records (VTC centres list, course mappings, active/historic intake cycles, candidate entries) directly from the central Frappe ERP at `http://45.90.123.75:8002`.
*   **Encapsulated Applications Module:** Facilitates multi-part form submissions (such as citizen files, birth certificates, and qualifications records) and maps them securely to remote Frappe doctypes.

### 2. Embedded Prisma SQLite Data Layer (Local DB)
*   Integrates **Prisma ORM (v7)** with a local SQLite database (`vtc_local.db`) to enable:
    *   **Student Account Storage:** Houses student profiles, admission details, and hashed sign-in passwords.
    *   **Local Announcements Hub:** CMS table used to store rich HTML announcement contents and asset attachments.

### 3. Integrated Security & Multi-Factor Auth (MFA)
*   **Student Login Logic:** Validates unique admission numbers against the local database using highly secure **bcrypt.hash** cryptography.
*   **Staff Dual-Factor Login:**
    1.  Credentials are submitted to the remote Frappe/ERPNext server for initial verification.
    2.  If authenticated, a secure **One-Time Passcode (OTP)** is generated locally using `OtpStore`.
    3.  The OTP is dispatched immediately to the user's verified telephone number via **Tilil SMS Gateway**.
    4.  Upon secondary OTP verification, a signed JWT access token is granted representing their system roles (e.g. `System Manager`, `VTC Administrator`).

### 4. Direct Uploads & Static Asset Delivery
*   Utilizes **Express Multer** storage pipelines to handle local file attachments and rich image assets embedded in announcements.

---

## 🧭 API Endpoints

### 🔓 Public / Visitor Endpoints
| Method | Path | Description |
|---|---|---|
| `GET` | `/api/vtc` | Retrieve a list of all Vocations Training Centres (VTCs) |
| `GET` | `/api/vtc/:name` | Fetch a single VTC incorporating manager profiles and locations |
| `GET` | `/api/courses` | Fetch the list of county technical course configurations |
| `GET` | `/api/intake-cycles` | List active admission cycles |
| `GET` | `/api/announcements` | Retrieve public announcements published by trainers/admins |
| `POST` | `/api/vtc-applications` | Submit a prospective student application (multipart files) |
| `GET` | `/api/vtc-applications/:name` | Track application decision by reference (e.g., `VTC-APP-2026-0428`) |

### 🔒 Student Secured Endpoints
| Method | Path | Description |
|---|---|---|
| `POST` | `/api/auth/student-login` | Local sign-in with admission credentials |
| `PATCH` | `/api/auth/change-password` | Update current account security credentials |

### 🔒 Staff & Administrative Endpoints
| Method | Path | Description |
|---|---|---|
| `POST` | `/api/auth/login` | Initial credentials validation against the county Frappe backend |
| `POST` | `/api/auth/verify-otp` | Submit OTP code to receive a signed JWT access session |
| `POST` | `/api/auth/resend-otp` | Dispatch a re-generated OTP verification code |
| `GET` | `/api/admin/announcements` | Fetch all historical and unpublished announcements board |
| `POST` | `/api/admin/announcements` | Construct new announcemet details with Tiptap metadata |
| `POST` | `/api/admin/announcements/upload-image` | Multi-image file attachment pipeline for news builder |
| `PATCH` | `/api/admin/announcements/:id` | Update announcement configuration or visibility tags |
| `DELETE` | `/api/admin/announcements/:id` | Purge outdated announcements records |

---

## ⚙️ Backend Setup & Maintenance

### 1. Dependencies Configuration
Ensure you have downloaded package.json packages in the root of the project, or navigate inside `vtc-nest` and run:
```bash
npm install
```

### 2. Environment Setup
Configure standard variables inside `vtc-nest/.env`:
```env
FRAPPE_BASE_URL=http://45.90.123.75:8002
FRAPPE_API_KEY=your_key_here
FRAPPE_API_SECRET=your_secret_here
JWT_SECRET=use-a-long-random-string
CORS_ORIGIN=*
TILILI_BASE_URL=https://api.tililtech.com/sms/v3/sendsms
TILILI_API_KEY=your_tilil_key
TILILI_SENDER_ID=T-TAVETAGOV
DATABASE_URL=file:./data/vtc_local.db
```

### 3. Database Syncing
Synchronize your local SQLite file with the Prisma schema configurations:
```bash
npx prisma db push
```

### 4. Running the application
```bash
# Development (Hot reload on service files change)
npm run start:dev

# Production (Build to JS and boot)
npm run build
npm run start:prod
```
