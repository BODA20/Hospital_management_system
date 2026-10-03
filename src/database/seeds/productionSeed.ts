/**
 * ┌─────────────────────────────────────────────────────────────────────────┐
 * │  CareOS Hospital – Production Seed Script                               │
 * │  File: src/database/seeds/productionSeed.ts                             │
 * │                                                                         │
 * │  SAFE TO RE-RUN (idempotent):                                           │
 * │    • All inserts use ON CONFLICT … DO UPDATE so re-running never        │
 * │      fails on duplicate-key violations.                                  │
 * │    • No data is deleted or truncated.                                   │
 * │                                                                         │
 * │  What this seeds:                                                       │
 * │    1. Primary admin account   (abodydade40@gmail.com)                  │
 * │    2. Core hospital departments (9 specialties)                         │
 * │                                                                         │
 * │  What this does NOT seed:                                               │
 * │    ✗ Dummy patients, fake appointments, or mock medical history         │
 * │                                                                         │
 * │  Run once on first deploy or after a volume reset:                      │
 * │    npm run seed:prod                                                    │
 * └─────────────────────────────────────────────────────────────────────────┘
 */

import bcrypt from 'bcrypt';
import db from '../../config/db';
import { UserRole } from '../../modules/users/user.types';

// ─── ANSI colour helpers (no extra deps) ─────────────────────────────────────
const clr = {
  reset:  '\x1b[0m',
  bold:   '\x1b[1m',
  green:  '\x1b[32m',
  cyan:   '\x1b[36m',
  yellow: '\x1b[33m',
  red:    '\x1b[31m',
  grey:   '\x1b[90m',
};

const log = {
  info:    (msg: string) => console.log(`${clr.cyan}ℹ${clr.reset}  ${msg}`),
  success: (msg: string) => console.log(`${clr.green}✔${clr.reset}  ${msg}`),
  warn:    (msg: string) => console.log(`${clr.yellow}⚠${clr.reset}  ${msg}`),
  error:   (msg: string) => console.error(`${clr.red}✖${clr.reset}  ${msg}`),
  section: (msg: string) => console.log(`\n${clr.bold}${clr.cyan}══ ${msg} ══${clr.reset}`),
  divider: ()            => console.log(`${clr.grey}${'─'.repeat(60)}${clr.reset}`),
};

// ─── Types ────────────────────────────────────────────────────────────────────

interface DepartmentRow {
  name:        string;
  code:        string;
  name_en:     string;
  name_ar:     string;
  description: string;
}

// ─── Master Data ──────────────────────────────────────────────────────────────

/** Core hospital departments — production data only, no dummy entries. */
const DEPARTMENTS: DepartmentRow[] = [
  {
    name:        'General Practice',
    code:        'GENP',
    name_en:     'General Practice',
    name_ar:     'الممارسة العامة',
    description: 'Primary care and routine health consultations',
  },
  {
    name:        'Cardiology',
    code:        'CARD',
    name_en:     'Cardiology',
    name_ar:     'طب القلب',
    description: 'Heart and cardiovascular disease specialists',
  },
  {
    name:        'Pediatrics',
    code:        'PEDS',
    name_en:     'Pediatrics',
    name_ar:     'طب الأطفال',
    description: 'Medical care for infants, children, and adolescents',
  },
  {
    name:        'Emergency Medicine',
    code:        'EMER',
    name_en:     'Emergency Medicine',
    name_ar:     'طب الطوارئ',
    description: 'Immediate treatment for acute illnesses and injuries',
  },
  {
    name:        'Orthopedics',
    code:        'ORTH',
    name_en:     'Orthopedics',
    name_ar:     'جراحة العظام',
    description: 'Bones, joints, muscles, ligaments, and tendons',
  },
  {
    name:        'Neurology',
    code:        'NEUR',
    name_en:     'Neurology',
    name_ar:     'طب الأعصاب',
    description: 'Brain, spinal cord, and nervous system disorders',
  },
  {
    name:        'Gynecology & Obstetrics',
    code:        'GYOB',
    name_en:     'Gynecology & Obstetrics',
    name_ar:     'أمراض النساء والتوليد',
    description: 'Women\'s reproductive health and maternity care',
  },
  {
    name:        'Dermatology',
    code:        'DERM',
    name_en:     'Dermatology',
    name_ar:     'طب الجلد',
    description: 'Skin, hair, and nail conditions',
  },
  {
    name:        'Radiology & Imaging',
    code:        'RADI',
    name_en:     'Radiology & Imaging',
    name_ar:     'الأشعة والتصوير الطبي',
    description: 'Medical imaging and diagnostic radiology services',
  },
];

// ─── Admin account ────────────────────────────────────────────────────────────

const OWNER = {
  full_name: process.env.OWNER_NAME || 'System Owner',
  email:     process.env.OWNER_EMAIL || 'owner@example.com',
  password:  process.env.OWNER_PASSWORD || 'ChangeThisNow123!',
  phone:     '+20000000000',
  role:      'owner' as any,
};

// ─── Seeder ───────────────────────────────────────────────────────────────────

async function seedDepartments(): Promise<void> {
  log.section('Step 1 — Core Departments');

  let created = 0;
  let updated = 0;

  for (const dept of DEPARTMENTS) {
    // xmax = 0 → new row was inserted; xmax > 0 → existing row was updated
    const result = await db.raw<{ rows: { id: number; name: string; inserted: boolean }[] }>(
      `INSERT INTO departments (name, code, name_en, name_ar, description)
       VALUES (?, ?, ?, ?, ?)
       ON CONFLICT (code) DO UPDATE
         SET name        = EXCLUDED.name,
             name_en     = EXCLUDED.name_en,
             name_ar     = EXCLUDED.name_ar,
             description = EXCLUDED.description,
             updated_at  = NOW()
       RETURNING id, name,
         (xmax = 0) AS inserted`,
      [dept.name, dept.code, dept.name_en, dept.name_ar, dept.description],
    );

    const row = result.rows[0];
    if ((row as any).inserted) {
      created++;
      log.success(`  Created dept [${dept.code}] ${dept.name_en}`);
    } else {
      updated++;
      log.info(`  Updated dept [${dept.code}] ${dept.name_en} (already existed)`);
    }
  }

  log.divider();
  log.success(`Departments: ${created} created, ${updated} updated  (${DEPARTMENTS.length} total)`);
}

export async function seedOwner(): Promise<void> {
  log.section('Step 2 — Primary Owner Account');

  // Check if any other owner exists with a different email
  const existingOwners = await db('users').where({ role: 'owner' });
  const otherOwner = existingOwners.find(o => o.email !== OWNER.email);
  if (otherOwner) {
    throw new Error(`An Owner account already exists with a different email (${otherOwner.email}). Multiple owners are not permitted. Aborting seed.`);
  }

  const existingUser = await db('users').where({ email: OWNER.email }).first();

  if (existingUser) {
    if (existingUser.role !== 'owner') {
      await db('users')
      .where({ email: OWNER.email })
      .update({
        role: 'owner',
        is_active: true,
      });
      log.success(`Owner account: Updated (already existed) - promoted ${OWNER.email} to owner.`);
    } else {
      log.info(`Owner account: Unchanged (already existed as owner).`);
    }
  } else {
    const saltRounds = Number(process.env.BCRYPT_SALT_ROUNDS ?? 12);
    log.info(`Hashing owner password (bcrypt, ${saltRounds} rounds)…`);
    const password_hash = await bcrypt.hash(OWNER.password, saltRounds);

    await db('users').insert({
      full_name: OWNER.full_name,
      email: OWNER.email,
      password_hash: password_hash,
      role: 'owner',
      phone: OWNER.phone,
      is_active: true,
      is_verified: true
    });
    log.success(`Owner account: Created new owner (${OWNER.email}).`);
  }

  console.log(`
  ${clr.bold}Owner Status${clr.reset}
  ${clr.grey}─────────────────────────────────────────${clr.reset}
  Email    : ${clr.cyan}${OWNER.email}${clr.reset}
  Role     : ${clr.yellow}OWNER${clr.reset}
  ${clr.grey}─────────────────────────────────────────${clr.reset}
`);
}

// ─── Entry-point ──────────────────────────────────────────────────────────────

async function runProductionSeed(): Promise<void> {
  console.log(`
${clr.bold}${clr.cyan}╔═══════════════════════════════════════════════════════════╗
║         CareOS — Production Database Seed                 ║
╚═══════════════════════════════════════════════════════════╝${clr.reset}
`);

  const env = process.env.NODE_ENV ?? 'development';
  log.info(`Environment : ${clr.bold}${env}${clr.reset}`);
  log.info(`Database    : ${clr.bold}${process.env.DB_NAME ?? process.env.DATABASE_URL?.split('/').pop() ?? '(from DATABASE_URL)'}${clr.reset}`);
  log.info(`Timestamp   : ${new Date().toISOString()}`);

  if (env === 'production') {
    log.warn('Running against PRODUCTION database — seed is idempotent, existing data is preserved.');
  }

  try {
    await seedDepartments();
    await seedOwner();

    console.log(`
${clr.bold}${clr.green}╔═══════════════════════════════════════════════════════════╗
║         ✅  Production seed completed successfully         ║
╚═══════════════════════════════════════════════════════════╝${clr.reset}
`);
  } catch (err: any) {
    log.error(`Seed failed: ${err?.message ?? err}`);
    if (err?.stack) console.error(err.stack);
    process.exit(1);
  } finally {
    await db.destroy();
  }
}

// Only auto-run when invoked directly (ts-node src/database/seeds/productionSeed.ts)
if (require.main === module) {
  runProductionSeed().then(() => process.exit(0));
}

export { runProductionSeed };
