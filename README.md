# 🏥 Hospital Management System

![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=flat-square&logo=postgresql&logoColor=white)
![Redis](https://img.shields.io/badge/Redis-DC382D?style=flat-square&logo=redis&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=flat-square&logo=docker&logoColor=white)
![CI](https://github.com/BODA20/Hospital_management_system/actions/workflows/ci.yml/badge.svg)

A comprehensive, RESTful backend system for managing hospital operations — including patient records, doctor assignments, appointment scheduling, visit tracking, and billing. Built with a security-first architecture featuring Redis-backed JWT session management and role-based access control.

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Architecture Overview](#architecture-overview)
- [Installation](#installation)
- [Running with Docker](#running-with-docker)
- [Usage](#usage)
- [Environment Variables](#environment-variables)
- [Project Structure](#project-structure)
- [Database Schema](#database-schema)
- [API Reference](#api-reference)
- [Screenshots / Demo](#screenshots--demo)
- [Contributing](#contributing)
- [Contact](#contact)

---

## Features

- **Role-Based Access Control (RBAC)** — Distinct roles for `owner`, `admin`, `doctor`, `nurse`, `receptionist`, and `patient` with route-level enforcement
- **JWT Authentication with Token Rotation** — Short-lived access tokens (15m) and long-lived refresh tokens (7d)
- **Redis-Backed Token Blacklisting** — Revoked tokens are instantly invalidated at the middleware layer without database lookups
- **Redis Session & Token Storage** — Password reset and email verification tokens stored ephemerally with TTL; no sensitive data persists in the database
- **Appointment & Visit Management** — Full lifecycle from scheduling to diagnosis and treatment recording
- **Billing & Stripe Integration** — Invoice generation, payment status tracking, and Stripe payment intent support
- **Staff Request Workflow** — Doctors and nurses can submit operational requests for admin review
- **Email Notifications** — Transactional emails via Nodemailer (password reset, appointment confirmations)
- **Input Validation** — All inputs validated with Zod schemas before reaching business logic
- **Health Check Endpoint** — Liveness probe for container orchestration and uptime monitoring
- **Containerized Deployment** — Multi-stage Docker build with Docker Compose for zero-configuration local and production environments
- **Database Migrations** — Version-controlled schema evolution with Knex.js

## Security Features

- **JWT Authentication** — Stateless authentication using short-lived access tokens.
- **Refresh Token Rotation** — Long-lived refresh tokens stored securely to issue new access tokens without requiring re-authentication.
- **Redis Token Blacklisting** — Revoked or logged-out tokens are immediately added to a Redis blacklist to prevent unauthorized access.
- **Role-Based Access Control (RBAC)** — Strict authorization checks at the route level to ensure users only access permitted resources based on their role (`owner`, `admin`, `doctor`, `nurse`, `receptionist`, `patient`).
- **Password Hashing with bcrypt** — Passwords are securely hashed and salted before storage.
- **Zod Validation** — Rigorous runtime type checking and input sanitization on all incoming request payloads.
- **Environment Variable Isolation** — Sensitive secrets and configuration are kept out of the codebase using `.env` files.
- **Token Expiration Policies** — Ephemeral data (like password reset and email verification tokens) is configured with strict Time-To-Live (TTL) values in Redis.

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Runtime** | Node.js + TypeScript |
| **Framework** | Express.js v5 |
| **Database** | PostgreSQL 16 |
| **ORM / Query Builder** | Knex.js v3 |
| **Cache / Session Store** | Redis 7 (via `redis` v4) |
| **Authentication** | JSON Web Tokens (jsonwebtoken) |
| **Password Hashing** | bcrypt |
| **Validation** | Zod |
| **Email** | Nodemailer |
| **Payments** | Stripe |
| **Testing** | Jest + Supertest |
| **Containerization** | Docker + Docker Compose |

---

## Architecture Overview

```mermaid
graph TD
    Client[Client Application] -->|HTTP/REST| API[Express API Router]
    
    subgraph Backend Services
        API --> Auth[Authentication Layer]
        Auth --> Logic[Business Logic Layer]
    end
    
    subgraph Data Layer
        Logic -->|Persistent Data| Postgres[(PostgreSQL)]
        Logic -->|Ephemeral State| Redis[(Redis Cache)]
    end
    
    subgraph External Services
        Logic -->|Payment Intents| Stripe[Stripe API]
        Logic -->|Transactional Emails| Email[Email Service]
    end
```

The system employs a layered architecture separating concerns between routing, authentication, business logic, and data access. Redis acts as a high-speed cache for session state and blacklists, while PostgreSQL serves as the primary source of truth for persistent business records.

### Request Lifecycle

```mermaid
flowchart TD
    A[Client Request] --> B[Express Router]
    B --> C{Authentication Middleware}
    C -->|Token Valid| D{Redis Blacklist Check}
    D -->|Not Blacklisted| E{RBAC Middleware}
    E -->|Authorized| F[Controller]
    F --> G[Service Layer]
    G --> H[(PostgreSQL / Redis)]
    H --> I[Response]
    I --> J[Client]
    
    C -.->|Invalid Token| 401[401 Unauthorized]
    D -.->|Blacklisted| 401
    E -.->|Unauthorized Role| 403[403 Forbidden]
```

### Authentication Flow

```mermaid
sequenceDiagram
    participant User
    participant API
    participant Redis
    
    User->>API: POST /login (credentials)
    API->>API: Validate Credentials (bcrypt)
    API->>API: Generate Access JWT (15m)
    API->>API: Generate Refresh Token (7d)
    API->>Redis: Store Refresh Token / Session
    API-->>User: Return Tokens
    
    User->>API: GET /protected (Bearer Token)
    API->>Redis: Check Blacklist
    Redis-->>API: Token Valid
    API->>API: Verify JWT Signature
    API-->>User: 200 OK (Protected Data)
    
    User->>API: POST /logout
    API->>Redis: Add Token to Blacklist
    API-->>User: 200 OK (Logged Out)
```

### Password Reset Flow

```mermaid
sequenceDiagram
    participant User
    participant API
    participant Redis
    participant Email Service
    
    User->>API: POST /api/v1/auth/forgot-password (email)
    API->>API: Generate Reset Token
    API->>Redis: Store Token (TTL: 15m)
    API->>Email Service: Send Email with Reset Link
    Email Service-->>User: Deliver Reset Email
    
    User->>API: PATCH /api/v1/auth/reset-password/:token (new_password)
    API->>Redis: Validate Token & Retrieve User ID
    API->>API: Hash new_password
    API->>API: Update User in Database
    API->>Redis: Invalidate Reset Token
    API-->>User: 200 OK (Password Updated)
```

---

## Installation

### Prerequisites

- Node.js >= 20
- PostgreSQL >= 16
- Redis >= 7
- npm >= 10

### Steps

```bash
# 1. Clone the repository
git clone https://github.com/BODA20/Hospital_management_system.git
cd Hospital_management_system

# 2. Install dependencies
npm install

# 3. Configure environment variables
cp .env.example .env
# Open .env and fill in your values (see Environment Variables section)

# 4. Run database migrations
npx knex migrate:latest --knexfile knexfile.ts

# 5. (Optional) Seed the database
npm run seed

# 6. Start the development server
npm run dev
```

The server will start on `http://localhost:3000` (when `PORT=3000` in `.env`, or `5000` by default).

---

## Running with Docker

The entire stack (app + PostgreSQL + Redis) can be spun up with a single command within an isolated Docker network.

```mermaid
graph TD
    Client[Client / Developer] -->|Port 3000| Network[Docker Network]
    
    subgraph Docker Infrastructure
        Network --> API[API Container: Node.js]
        API -->|Port 5432| DB[PostgreSQL Container]
        API -->|Port 6379| Cache[Redis Container]
    end
```

```bash
# 1. Copy and configure the environment file
cp .env.example .env

# 2. Build and start all services
docker compose up --build

# 3. To run in detached mode
docker compose up --build -d

# 4. To tear down and remove volumes
docker compose down -v
```

> **Note:** The application container will wait for PostgreSQL and Redis to pass their healthchecks before starting, and will automatically run database migrations on boot.

### Service Ports

| Service | Host Port | Container Port |
|---|---|---|
| API Server | `3000` | `3000` |
| PostgreSQL | `5433` | `5432` |
| Redis | `6379` | `6379` |

---

## Usage

### Development

```bash
# Start with hot-reload
npm run dev

# Run the test suite
npm test

# Run tests with coverage
npm run test:coverage

# Build for production
npm run build

# Start the production build
npm start
```

### Health Check

```bash
curl http://localhost:3000/health
# → { "ok": true }
```

### Authenticating Requests

All protected endpoints require a valid Bearer token in the `Authorization` header:

```bash
curl -H "Authorization: Bearer <your_access_token>" \
     http://localhost:3000/api/v1/patients
```

---

## Environment Variables

Copy `.env.example` to `.env` and configure each variable:

```bash
cp .env.example .env
```

| Variable | Description | Example |
|---|---|---|
| `NODE_ENV` | Application environment | `development` / `production` |
| `PORT` | HTTP server port (`3000` in Docker / `.env.example`, defaults to `5000` if unset) | `3000` |
| `APP_URL` | Backend base URL used in email links & Stripe callbacks | `http://localhost:3000` |
| `FRONTEND_URL` | Frontend base URL for CORS & redirects | `http://localhost:5173` |
| `ALLOWED_ORIGINS` | Comma-separated CORS allowlist | `http://localhost:3000,http://localhost:5173` |
| `DB_HOST` | PostgreSQL host | `localhost` (local) / `db` (Docker) |
| `DB_PORT` | PostgreSQL port | `5432` |
| `DB_USER` | PostgreSQL username | `postgres` |
| `DB_PASSWORD` | PostgreSQL password | `your_strong_password` |
| `DB_NAME` | PostgreSQL database name | `hospital_db` |
| `DATABASE_URL` | Full PostgreSQL connection URI | `postgres://postgres:...@localhost:5432/hospital_db` |
| `REDIS_URL` | Redis connection URI | `redis://localhost:6379` |
| `JWT_SECRET` | Secret for signing access & refresh JWTs (required) | 256-bit random string |
| `APPOINTMENT_ACTION_SECRET` | HMAC secret for signed email appointment action tokens (falls back to `JWT_SECRET`) | 256-bit random string |
| `BCRYPT_SALT_ROUNDS` | bcrypt cost factor | `12` |
| `EMAIL_HOST` | SMTP server host | `smtp.example.com` |
| `EMAIL_PORT` | SMTP server port | `587` |
| `EMAIL_SECURE` | Use TLS (`true` for port 465, `false` for STARTTLS) | `false` |
| `EMAIL_USER` | SMTP username | `noreply@example.com` |
| `EMAIL_PASS` | SMTP password | `your_smtp_password` |
| `EMAIL_FROM` | Default From header for emails | `"MediCare HMS <noreply@medicare-hms.local>"` |
| `STRIPE_SECRET_KEY` | Stripe API secret key | `sk_test_...` |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook signing secret | `whsec_...` |
| `STRIPE_SUCCESS_URL` | Redirect URL after Stripe Checkout success | `http://localhost:5173/billing/success` |
| `STRIPE_CANCEL_URL` | Redirect URL after Stripe Checkout cancellation | `http://localhost:5173/billing/cancel` |

> **Security:** Never commit your `.env` file. It is git-ignored by default.

---

## Project Structure

```
Hospital_management_system/
├── migrations/                    # Knex TypeScript database migrations
├── src/
│   ├── common/
│   │   ├── errors/                # AppError class
│   │   ├── middleware/            # auth (protect, restrictTo, isAdminOrOwner), validate, errorHandler
│   │   ├── services/              # redisCache.service.ts
│   │   └── utils/                 # asyncHandler, email, logger, phone
│   ├── config/
│   │   ├── db.ts                  # Knex PostgreSQL connection & table types
│   │   └── redis.ts               # node-redis v4 client & reconnect strategy
│   ├── jobs/
│   │   ├── appointmentWorker.ts   # Auto-expire missed appointments worker
│   │   └── unverifiedCleanupWorker.ts
│   └── modules/                   # 16 domain modules
│       ├── appointments/          # /api/v1/appointments
│       ├── audit/                 # /api/v1/audit
│       ├── auth/                  # /api/v1/auth
│       ├── billing/               # /api/v1/billing & /api/v1/billing/webhooks/stripe
│       ├── dashboard/             # /api/v1/dashboard
│       ├── department/            # /api/v1/departments
│       ├── doctors/               # /api/v1/doctors
│       ├── metrics/               # /api/v1/metrics
│       ├── notifications/         # /api/v1/notifications (incl. SSE /stream)
│       ├── nurses/                # /api/v1/nurses
│       ├── patients/              # /api/v1/patients
│       ├── reception/             # /api/v1/reception
│       ├── staff_application/     # /api/v1/staff-applications
│       ├── sttaf_request/         # /api/v1/staff-requests
│       ├── users/                 # /api/v1/users, /api/v1/admins, /api/v1/shifts
│       └── visits/                # /api/v1/visits
│
├── tests/                         # Jest + Supertest unit & integration suites (35 suites)
├── dist/                          # Compiled production output (git-ignored)
├── app.ts                         # Express app configuration & middleware
├── server.ts                      # Application entry point, auto-migrations & workers
├── knexfile.ts                    # Knex configuration (dev, test, production)
├── Dockerfile                     # Multi-stage production Docker build
├── docker-compose.yml             # Postgres, Redis, and production API orchestration
├── .dockerignore
├── .env.example
└── package.json
```

---

## Database Schema

```mermaid
erDiagram
    users ||--o{ patients : "is a"
    users ||--o{ doctors : "is a"
    users ||--o{ nurses : "is a"
    users ||--o{ staff_requests : creates
    
    departments ||--o{ doctors : employs
    departments ||--o{ nurses : employs
    
    doctors ||--o{ appointments : accepts
    patients ||--o{ appointments : books
    
    doctors ||--o{ visits : attends
    patients ||--o{ visits : undergoes
    appointments ||--o| visits : results_in
    
    patients ||--o{ invoices : receives
    visits ||--o| invoices : generates
    invoices ||--o{ invoice_items : contains
    invoices ||--o{ payments : settled_by
```

The schema is managed entirely through Knex migrations. Core tables:

```
users
  ├── id, full_name, email, phone, password_hash, password_change_at
  ├── role: owner | admin | doctor | nurse | receptionist | patient
  └── assigned_shift, is_active, is_verified, is_on_leave, created_at, updated_at

patients          ──► users (CASCADE)
  └── date_of_birth, gender, blood_type, medical_history, phone, address

patient_vitals    ──► patients (CASCADE)
  └── blood_pressure_sys, blood_pressure_dia, heart_rate, temperature, weight, respiratory_rate, notes

doctors           ──► users (CASCADE), departments (SET NULL)
  └── specialization, license_number, consultation_fee, years_of_experience, bio

nurses            ──► users (CASCADE), departments (SET NULL)
  └── shift (morning|evening|night), license_number, years_of_experience, notes

departments
  └── name, name_en, name_ar, description

appointments      ──► patients, doctors, departments
  └── appointment_date, time_slot, starts_at, ends_at, queue_number, queue_status,
      booking_source (online|walk_in), payment_status,
      status: pending|confirmed|checked_in|with_nurse|in_consultation|in_progress|completed|cancelled|no_show|missed

visits            ──► appointments (SET NULL), patients, doctors, departments
  └── status: awaiting_vitals|ready_for_doctor|in_progress|completed|cancelled,
      check_in_at, check_out_at, chief_complaint, diagnosis, treatment_plan, vitals (jsonb)

invoices          ──► patients, visits (SET NULL)
  └── invoice_no, total_amount, discount, tax, final_amount,
      status: pending|paid|cancelled, payment_method (cash|card)

invoice_items     ──► invoices (CASCADE)
  └── description, quantity, unit_price, line_total

payments          ──► invoices (CASCADE)
  └── amount, method, status, stripe_session_id

staff_applications──► users
  └── requested_role (doctor|nurse|receptionist), requested_shift, specialization_notes, status

staff_requests    ──► users
  └── request_type, description, requested_role, status: pending|approved|rejected, approved_by

notifications     ──► users
  └── type, title, message, entity_type, entity_id, is_read

security_logs     ──► users
  └── actor_name, action_type, description, ip_address, created_at
```

> Ephemeral data (refresh sessions, OTPs, password reset tokens with 15m TTL, email change tokens, and access-token blacklists) is stored in **Redis** with TTL — not in the database.

---

## Quick cURL / API Testing

Verify the running server and authentication flow directly from your terminal:

```bash
# 1. Health check
curl http://localhost:3000/health
# → { "ok": true }

# 2. Register a new patient account (sends 6-digit OTP to email)
curl -X POST http://localhost:3000/api/v1/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "full_name": "Jane Doe",
    "email": "jane.doe@example.com",
    "phone": "+201001234567",
    "password": "StrongPassword123!"
  }'

# 3. Log in to obtain access & refresh tokens
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "jane.doe@example.com",
    "password": "StrongPassword123!"
  }'
```

---

## API Reference

All API modules are mounted under `/api/v1`.

### Authentication (`/api/v1/auth`)

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/v1/auth/signup` | ❌ | Register a new user and send 6-digit OTP |
| `POST` | `/api/v1/auth/verify-otp` | ❌ | Verify signup OTP |
| `POST` | `/api/v1/auth/resend-otp` | ❌ | Resend OTP |
| `POST` | `/api/v1/auth/login` | ❌ | Login and receive `{ accessToken, refreshToken }` |
| `POST` | `/api/v1/auth/refresh` | ❌ | Exchange refresh token for rotated token pair |
| `POST` | `/api/v1/auth/forgot-password` | ❌ | Send password reset email (15m TTL) |
| `PATCH` | `/api/v1/auth/reset-password/:token` | ❌ | Reset password using token from email |
| `GET` | `/api/v1/auth/verify-email/:token` | ❌ | Confirm pending email change |
| `PATCH` | `/api/v1/auth/change-email` | ✅ Bearer | Request email change (requires current password) |
| `PATCH` | `/api/v1/auth/change-password` | ✅ Bearer | Change password & revoke all active sessions |
| `POST` | `/api/v1/auth/logout` | ✅ Bearer | Blacklist access token & revoke refresh session |

### Core Modules (`/api/v1/*`)

| Base Path | Module | Key Capabilities |
|---|---|---|
| `/api/v1/users` | Users | Profile (`GET/PATCH /me`), admin/owner user management, deactivation |
| `/api/v1/admins` | Admins | Department assignments (`PUT /assign-department`), direct staff creation (`POST /staff/create`) |
| `/api/v1/shifts` | Shifts | Staff shift updates (`PATCH /:userId`) |
| `/api/v1/patients` | Patients | Patient CRUD, `/me`, `/me/appointments`, `/me/records`, `/me/vitals` |
| `/api/v1/doctors` | Doctors | Public doctor directory (sanitized), `/me`, `/my-appointments`, `/notes` |
| `/api/v1/nurses` | Nurses | Nurse directory, `/vitals-queue`, `/me/beds`, `/me/tasks` |
| `/api/v1/departments` | Departments | Department CRUD and `GET /:departmentId/doctors` |
| `/api/v1/appointments` | Appointments | Booking, scheduling, `/check-in`, `/complete`, signed `/confirm`, `/cancel`, `/public-action` |
| `/api/v1/visits` | Visits | Nurse check-in, vitals recording, doctor consultation, visit completion |
| `/api/v1/reception` | Reception | Walk-in registration & booking, today's queue board, booked slots, check-in, cash/online payment |
| `/api/v1/billing` | Billing | Invoices, line items, cash/card payments, Stripe Checkout & raw-body `/webhooks/stripe`, daily revenue |
| `/api/v1/staff-applications` | Staff Applications | Doctor/nurse/receptionist onboarding applications & admin approval |
| `/api/v1/staff-requests` | Staff Requests | Leave / shift-change operational requests & approval workflow |
| `/api/v1/dashboard` | Dashboard | KPI stats & admin summary (`period` or bounded `startDate`/`endDate`) |
| `/api/v1/audit` | Audit | Admin security logs (`GET /security-logs`, max `limit=100`) |
| `/api/v1/metrics` | Metrics | System/hospital metrics overview |
| `/api/v1/notifications` | Notifications | Real-time SSE `/stream`, list, unread count, mark as read |

### System

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/health` | ❌ | Liveness probe (`{ "ok": true }`) |

---

## Screenshots / Demo

> Screenshots and a live demo will be added upon deployment.

```
[ Login Flow ]          → POST /api/v1/auth/login → JWT issued → Redis session
[ Appointment Booking ] → POST /api/v1/appointments → doctor + patient linked
[ Billing + Stripe ]    → POST /api/v1/billing/:id/create-checkout-session → Stripe Checkout session
[ Admin Dashboard ]     → Role-gated views per user type
```

---

## Contributing

Contributions are welcome. Please follow these steps:

1. **Fork** the repository
2. **Create** a feature branch: `git checkout -b feature/your-feature-name`
3. **Commit** your changes with a descriptive message: `git commit -m "feat: add appointment reminders"`
4. **Push** to your branch: `git push origin feature/your-feature-name`
5. **Open** a Pull Request against `main`

### Code Style

- All code is written in **TypeScript** — no `any` types without justification
- Follow the existing module structure: `controllers/` → `services/` → `db`
- Input validation must use **Zod** schemas
- All new endpoints must have corresponding **Jest** integration tests

### Commit Convention

This project follows [Conventional Commits](https://www.conventionalcommits.org/):

```
feat:     A new feature
fix:      A bug fix
refactor: Code change that neither fixes a bug nor adds a feature
test:     Adding or updating tests
chore:    Build process, dependency updates
docs:     Documentation changes
```

---

## Contact

For questions, feedback, or collaboration:

- **GitHub:** [@BODA20](https://github.com/BODA20)
- **Email:** boda.saber.dev@gmail.com
- **LinkedIn:** [Abdelrahman Fattouh](https://www.linkedin.com/in/abdelrahman-fattouh-1165bb407)

---

<p align="center">Built with care for healthcare infrastructure reliability and security.</p>
