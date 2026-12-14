import 'dotenv/config';
import express from 'express';
import { errorHandler } from './src/common/middleware/errorHandler';
import usersRoutes from './src/modules/users/routes';
import adminsRouter from './src/modules/users/admins.routes';
import shiftsRouter from './src/modules/users/shifts.routes';
import authRoutes from './src/modules/auth/auth.routes';
import { staffRequestRouter } from './src/modules/sttaf_request/staff_request.routes';
import { staffApplicationRouter } from './src/modules/staff_application/staff_application.routes';
import { doctorsRouter } from './src/modules/doctors/doctors.routes';
import { appointmentsRouter } from './src/modules/appointments/appo.routes';
import { departmentsRouter } from './src/modules/department/department.routes';
import { nursesRouter } from './src/modules/nurses/nurses.routes';
import { patientsRouter } from './src/modules/patients/patients.routes';
import { visitsRouter } from './src/modules/visits/visits.routes';
import { dashboardRouter } from './src/modules/dashboard/dashboard.routes';
import { billingRouter } from './src/modules/billing/billing.routes';
import { stripeWebhookRouter } from './src/modules/billing/stripe.webhook.routes';
import auditRouter from './src/modules/audit/audit.routes';
import metricsRouter from './src/modules/metrics/metrics.routes';
import { receptionRouter } from './src/modules/reception/reception.routes';
import { notificationsRouter } from './src/modules/notifications/notifications.routes';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import cors from 'cors';

export const app = express();
app.set('trust proxy', 1);

const defaultOrigins = [
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:3001',
  'http://127.0.0.1:3001',
];
const envOrigins = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(',').map((o) => o.trim()).filter(Boolean)
  : [];
const frontendOrigin = process.env.FRONTEND_URL ? [process.env.FRONTEND_URL.trim()] : [];
const staticAllowedOrigins = Array.from(new Set([...defaultOrigins, ...envOrigins, ...frontendOrigin]));

// Restrict Vercel origins strictly to this project's own frontend deployment pattern
const projectVercelPattern = /^https:\/\/hospital-management-system(-[a-z0-9-]+)?\.vercel\.app$/;

app.use(helmet());
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow non-browser requests (curl, Postman, server-to-server)
      if (!origin) return callback(null, true);
      // Allow explicit origins (localhost, ALLOWED_ORIGINS, FRONTEND_URL)
      if (staticAllowedOrigins.includes(origin)) return callback(null, true);
      // Allow only this project's own Vercel preview/production deployments
      if (projectVercelPattern.test(origin)) return callback(null, true);
      callback(new Error(`CORS: origin '${origin}' not allowed`));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  })
);
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, 
  max: 100, 
  message: { status: 'fail', message: 'Too many requests from this IP, please try again later.' },
  standardHeaders: true, 
  legacyHeaders: false, 
});
app.use('/api', globalLimiter);

// Stripe webhook MUST be mounted BEFORE express.json() so signature verification receives the raw Buffer
app.use('/api/v1/billing/webhooks/stripe', express.raw({ type: 'application/json' }), stripeWebhookRouter);

app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

app.get('/health', (_req, res) => res.json({ ok: true }));

// ─── API Routes ────────────────────────────────────────────────────────────────
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/users', usersRoutes);
app.use('/api/v1/staff-requests', staffRequestRouter);
app.use('/api/v1/staff-applications', staffApplicationRouter);
app.use('/api/v1/doctors', doctorsRouter);
app.use('/api/v1/appointments', appointmentsRouter);
app.use('/api/v1/departments', departmentsRouter);
app.use('/api/v1/nurses', nursesRouter);
app.use('/api/v1/patients', patientsRouter);
app.use('/api/v1/visits', visitsRouter);
app.use('/api/v1/dashboard', dashboardRouter);
app.use('/api/v1/billing', billingRouter);
app.use('/api/v1/billing/invoices', billingRouter);
app.use('/api/v1/admins', adminsRouter);
app.use('/api/v1/admin', adminsRouter);
app.use('/api/v1/shifts', shiftsRouter);
app.use('/api/v1/audit', auditRouter);
app.use('/api/v1/metrics', metricsRouter);
app.use('/api/v1/reception', receptionRouter);
app.use('/api/v1/notifications', notificationsRouter);

// ─── 404 Handler ───────────────────────────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({
    status: 'error',
    message: 'Route not found',
  });
});

app.use(errorHandler);
