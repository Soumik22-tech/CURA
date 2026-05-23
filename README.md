# ⚕️ CURA — Smart Prescription Reader & Vitals Tracker

CURA is a modern, dark-themed clinical portal designed to parse handwritten or printed medical prescriptions, compile structured medication schedules, index lab tests, and track blood pressure trends over time. 

Powered by **Google Gemini** (with multi-model fallback safety), **Clerk Authentication**, and **Neon PostgreSQL**, CURA hides API keys securely on the backend while providing a premium, fluid user experience.

---

## ✨ Features

- **🔑 Bespoke Clinical Auth (Clerk-powered)**: Bespoke dark-themed registration, login (Google OAuth and Email/Password), and dynamic 6-digit email OTP verification.
- **🧠 Multi-Model Fallback Engine**: Uses `gemini-3.5-flash` as the main OCR parsing model to avoid rate limits, falling back automatically to `gemini-3.1-pro-preview`, `gemini-2.5-flash`, and `gemini-1.5-flash` in sequence.
- **📊 Vitals & Trend Analytics**: Extracts blood pressure readings dynamically and plots them on a custom SVG trend-line chart (Systolic & Diastolic tracks) alongside aggregated historical blood test requests.
- **🖨️ Clean Print Engine**: Print media css overrides allow users to print only the core prescription diagnostics sheet in high-contrast black-on-white, hiding all web navigations, sidebars, and dashboard control buttons.
- **🔒 Secure Backend Proxy**: Secure Express.js wrapper that protects API keys and handles Neon DB transactions.

---

## 🛠️ Technology Stack

- **Frontend**: React (Vite), Tailwind CSS, Lucide Icons, Clerk React SDK.
- **Backend**: Express.js, TypeScript, Google Gen AI Node SDK.
- **Database**: Neon PostgreSQL serverless client.

---

## 🚀 Quick Start & Local Setup

### 1. Clone & Install Dependencies
```bash
# Clone the repository and install Node.js packages
npm install
```

### 2. Configure Environment Variables
Create a `.env` file in the root directory (based on `.env.example`):
```env
# Gemini API key for OCR parsing
GEMINI_API_KEY="AIzaSy..."

# Neon PostgreSQL connection string
DATABASE_URL="postgresql://username:password@your-host.neon.tech/dbname?sslmode=require"

# Clerk authentication credentials
VITE_CLERK_PUBLISHABLE_KEY="pk_test_..."
CLERK_SECRET_KEY="sk_test_..."
```

### 3. Bootstrap Neon PostgreSQL Database
Run the SQL bootstrap script found in [production/schema.sql](file:///c:/MY%20PROJECTS/smart-prescription-reader/production/schema.sql) inside your Neon SQL Editor console to initialize the tables:
- `patient_users` (Holds demographics and allergies)
- `prescription_history` (Master table for scans)
- `medications` (Individual dosage times: morning/noon/night)
- `blood_tests` (Extracted diagnostic orders)

### 4. Run the Application
Open two terminals to run the backend proxy and frontend concurrently:

```bash
# Terminal 1: Run Express Backend Server (Port 3001)
npx tsx production/server.ts

# Terminal 2: Run Vite Dev Client (Port 3000)
npm run dev
```

---

## 🗃️ Database Schema Architecture

```mermaid
erDiagram
    patient_users ||--o{ prescription_history : "has"
    prescription_history ||--o{ medications : "contains"
    prescription_history ||--o{ blood_tests : "requests"

    patient_users {
        string id PK "Clerk User ID"
        string email
        string name
        int age
        string gender
        string blood_group
        text allergies
    }

    prescription_history {
        string id PK
        string patient_id FK
        string doctor_name
        timestamp date
        string file_name
        string preview_url
        string blood_pressure
        text medical_instructions
    }

    medications {
        int id PK
        string prescription_id FK
        string medicine_name
        string morning
        string afternoon
        string night
        text instructions
    }

    blood_tests {
        int id PK
        string prescription_id FK
        string test_name
    }
```

---

## 🌍 Production Deployment

### 1. Deploy the Frontend (Vite) on Vercel
1. Link your GitHub repository to **Vercel**.
2. Vercel automatically selects the **Vite** build parameters.
3. Configure the `VITE_CLERK_PUBLISHABLE_KEY` environment variable in the Vercel dashboard.
4. Click **Deploy**.

### 2. Deploy the Backend (Express) on Render / Railway
1. Import the project to **Render** or **Railway** as a Web Service.
2. Build command: `npm run build` (or direct package execution).
3. Start command: `npx tsx production/server.ts`
4. Add `DATABASE_URL`, `CLERK_SECRET_KEY`, and `GEMINI_API_KEY` to the service environment configurations.
5. In [src/App.tsx](file:///c:/MY%20PROJECTS/smart-prescription-reader/src/App.tsx), change your API fetch URL targets from `http://localhost:3001` to your hosted backend URL.
