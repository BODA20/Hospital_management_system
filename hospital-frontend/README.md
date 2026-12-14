# CareOS Hospital Management System — Frontend

React 18 + TypeScript + Vite + Tailwind CSS SPA for the Hospital Management System.

## Tech Stack

- **Framework:** React 18 + TypeScript
- **Build Tool:** Vite 4 (dev server on port `3001`, proxying `/api/*` to backend port `3000`)
- **Routing:** React Router DOM v6 with `ProtectedRoute` RBAC guards
- **HTTP Client:** Axios (`src/services/apiClient.ts`) with `Authorization: Bearer <accessToken>` injection and single-flight 401 refresh queue
- **Styling:** Tailwind CSS + Lucide icons

## Roles & Workspaces

| Role | Default Route | Workspace Capabilities |
|---|---|---|
| `owner` / `admin` | `/admin/dashboard` | User & staff management, departments, staff applications/requests, audit logs, metrics, billing |
| `doctor` | `/doctor/dashboard` | Today's schedule, appointments, clinical visits & vitals review, printable prescriptions |
| `nurse` | `/nurse/dashboard` | Vitals queue, nurse check-in, bed occupancy & shift tasks |
| `receptionist` | `/reception/dashboard` | Walk-in registration & booking, live queue board, appointment check-in, cash/card billing |
| `patient` | `/patient/dashboard` | Doctor/department directory, appointments, medical records, Stripe Checkout & billing |

## Environment Variables

Create `hospital-frontend/.env` (for local Vite dev):

```env
VITE_API_BASE_URL=/api/v1
```

In production (e.g. Vercel), set `VITE_API_BASE_URL` to your deployed backend `/api/v1` base URL.

## Architecture Overview

```
src/
├── app/            # AuthContext, ToastContext, and router.tsx (RBAC route tree)
├── components/     # Layout (RoleShell, Sidebar, Topbar, NotificationBell, ProtectedRoute), UI primitives, PrescriptionPrint
├── features/       # Domain views (admin, doctor, nurse, patient, reception, billing, auth, public)
├── hooks/          # useAuth, useToast, usePageMeta
├── services/       # apiClient.ts + typed domain API services
├── types/          # Domain TypeScript interfaces (auth, appointment, billing, visit, user, dashboard)
└── utils/          # constants.ts and formatters.ts
```

## Setup & Commands

```bash
cd hospital-frontend
npm install

# Start Vite dev server (http://localhost:3001)
npm run dev

# Type-check and build production bundle
npx tsc --noEmit && npm run build

# Lint
npm run lint
```
