import type { Knex } from 'knex';

function normalizePhoneNumber(raw: string): string {
  let cleaned = raw.replace(/[\s\-\(\)]/g, '');
  if (cleaned.startsWith('00')) {
    cleaned = '+' + cleaned.slice(2);
  }
  if (/^01[0125]\d{8}$/.test(cleaned)) {
    cleaned = '+20' + cleaned.slice(1);
  }
  return cleaned;
}

export async function up(knex: Knex): Promise<void> {
  // 1. Drop NOT NULL constraint and default on users.phone if set
  await knex.raw(`ALTER TABLE users ALTER COLUMN phone DROP NOT NULL`);
  await knex.raw(`ALTER TABLE users ALTER COLUMN phone DROP DEFAULT`);

  // 2. Clear placeholder and empty strings to NULL so they do not conflict
  await knex('users')
    .where('phone', 'NOT_PROVIDED')
    .orWhere('phone', '')
    .orWhereRaw("TRIM(phone) = ''")
    .update({ phone: null });

  // 3. Normalize existing phone values
  const usersWithPhone = await knex('users')
    .whereNotNull('phone')
    .select('id', 'phone');

  for (const user of usersWithPhone) {
    if (user.phone) {
      const normalized = normalizePhoneNumber(user.phone);
      await knex('users')
        .where({ id: user.id })
        .update({ phone: normalized });
    }
  }

  // 4. Abort with a clear message listing duplicates if any exist
  const duplicates = await knex.raw(`
    SELECT phone, COUNT(*) as count, ARRAY_AGG(id) as user_ids, ARRAY_AGG(email) as emails
    FROM users
    WHERE phone IS NOT NULL
    GROUP BY phone
    HAVING COUNT(*) > 1
  `);

  const dupRows = duplicates.rows || [];
  if (dupRows.length > 0) {
    const detail = dupRows
      .map((d: any) => `Phone '${d.phone}' used by user IDs [${d.user_ids}] (emails: [${d.emails}])`)
      .join('; ');
    throw new Error(
      `Migration aborted: duplicate phone numbers found in users table. Clean up duplicates before applying unique constraint: ${detail}`
    );
  }

  // 5. Create partial unique index
  await knex.raw(`CREATE UNIQUE INDEX users_phone_unique ON users (phone) WHERE phone IS NOT NULL`);
}

export async function down(knex: Knex): Promise<void> {
  await knex.raw(`DROP INDEX IF EXISTS users_phone_unique`);
}
