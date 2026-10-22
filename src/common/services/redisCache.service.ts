import redisClient from '../../config/redis';
import logger from '../utils/logger';

// ── Generic Redis Cache Service with In-Memory Fallback ──────────────────────────
// When Redis is offline, we fallback to a local Map to keep sessions and cache working.

const fallbackCache = new Map<string, { value: string; expiresAt: number | null }>();

// Periodically evict expired items from memory fallback cache
setInterval(() => {
  const now = Date.now();
  for (const [key, item] of fallbackCache.entries()) {
    if (item.expiresAt && item.expiresAt < now) {
      fallbackCache.delete(key);
    }
  }
}, 60000).unref();

const isRedisAvailable = (): boolean => {
  return redisClient.isOpen && redisClient.isReady;
};

// ── Internal helpers (used by the new functions below) ───────────────────────

function parse<T>(raw: string): T {
  try {
    return JSON.parse(raw) as T;
  } catch {
    return raw as unknown as T;
  }
}

/** Memory-fallback read that evicts expired entries. */
function getLive(key: string): { value: string; expiresAt: number | null } | null {
  const item = fallbackCache.get(key);
  if (!item) return null;
  if (item.expiresAt && item.expiresAt < Date.now()) {
    fallbackCache.delete(key);
    return null;
  }
  return item;
}

/**
 * Stores a value in Redis with an optional TTL. Fallbacks to memory cache if Redis is down.
 */
export async function set(
  key: string,
  value: unknown,
  ttlInSeconds?: number,
): Promise<void> {
  const serialised = typeof value === 'string' ? value : JSON.stringify(value);

  if (isRedisAvailable()) {
    try {
      if (ttlInSeconds !== undefined) {
        await redisClient.set(key, serialised, { EX: ttlInSeconds });
      } else {
        await redisClient.set(key, serialised);
      }
      return;
    } catch (err: any) {
      logger.error('Redis SET failed, falling back to memory', { key, error: err.message });
    }
  }

  // Fallback to memory cache
  const expiresAt = ttlInSeconds !== undefined ? Date.now() + (ttlInSeconds * 1000) : null;
  fallbackCache.set(key, { value: serialised, expiresAt });
}

/**
 * Retrieves a value from Redis and deserialises it back to type T. Fallbacks to memory cache if Redis is down.
 */
export async function get<T>(key: string): Promise<T | null> {
  if (isRedisAvailable()) {
    try {
      const raw = await redisClient.get(key);
      if (raw !== null) {
        try {
          return JSON.parse(raw) as T;
        } catch {
          return raw as unknown as T;
        }
      }
      return null;
    } catch (err: any) {
      logger.error('Redis GET failed, checking memory fallback', { key, error: err.message });
    }
  }

  // Fallback to memory cache
  const item = fallbackCache.get(key);
  if (!item) return null;

  if (item.expiresAt && item.expiresAt < Date.now()) {
    fallbackCache.delete(key);
    return null;
  }

  const raw = item.value;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return raw as unknown as T;
  }
}

/**
 * Deletes a key from Redis, invalidating any cached value. Fallbacks to memory cache if Redis is down.
 */
export async function del(key: string): Promise<void> {
  if (isRedisAvailable()) {
    try {
      await redisClient.del(key);
      return;
    } catch (err: any) {
      logger.error('Redis DEL failed, deleting from memory fallback', { key, error: err.message });
    }
  }

  fallbackCache.delete(key);
}

/**
 * Returns `true` if the key exists in Redis. Fallbacks to memory cache if Redis is down.
 */
export async function exists(key: string): Promise<boolean> {
  if (isRedisAvailable()) {
    try {
      const count = await redisClient.exists(key);
      return count > 0;
    } catch (err: any) {
      logger.error('Redis EXISTS failed, checking memory fallback', { key, error: err.message });
    }
  }

  const item = fallbackCache.get(key);
  if (!item) return false;

  if (item.expiresAt && item.expiresAt < Date.now()) {
    fallbackCache.delete(key);
    return false;
  }

  return true;
}

// ═════════════════════════════════════════════════════════════════════════════
// NEW: atomic helpers required by session / otp / password services
// ═════════════════════════════════════════════════════════════════════════════

/**
 * Atomically reads AND deletes a key (Redis GETDEL, Redis >= 6.2).
 * Only ONE concurrent caller receives the value; everyone else gets null.
 */
export async function getDel<T>(key: string): Promise<T | null> {
  if (isRedisAvailable()) {
    try {
      const raw = await redisClient.getDel(key);
      return raw === null ? null : parse<T>(raw);
    } catch (err: any) {
      logger.error('Redis GETDEL failed, using memory fallback', { key, error: err.message });
    }
  }

  const item = getLive(key);
  fallbackCache.delete(key);
  return item ? parse<T>(item.value) : null;
}

/** Adds a member to a SET and refreshes the set's TTL. */
export async function sAdd(key: string, member: string, ttlInSeconds: number): Promise<void> {
  if (isRedisAvailable()) {
    try {
      await redisClient.multi().sAdd(key, member).expire(key, ttlInSeconds).exec();
      return;
    } catch (err: any) {
      logger.error('Redis SADD failed, using memory fallback', { key, error: err.message });
    }
  }

  const item = getLive(key);
  const members: string[] = item ? parse<string[]>(item.value) : [];
  if (!members.includes(member)) members.push(member);
  fallbackCache.set(key, {
    value: JSON.stringify(members),
    expiresAt: Date.now() + ttlInSeconds * 1000,
  });
}

/** Removes a member from a SET. */
export async function sRem(key: string, member: string): Promise<void> {
  if (isRedisAvailable()) {
    try {
      await redisClient.sRem(key, member);
      return;
    } catch (err: any) {
      logger.error('Redis SREM failed, using memory fallback', { key, error: err.message });
    }
  }

  const item = getLive(key);
  if (!item) return;
  const members = parse<string[]>(item.value).filter((m) => m !== member);
  fallbackCache.set(key, { value: JSON.stringify(members), expiresAt: item.expiresAt });
}

/** Returns all members of a SET. */
export async function sMembers(key: string): Promise<string[]> {
  if (isRedisAvailable()) {
    try {
      return await redisClient.sMembers(key);
    } catch (err: any) {
      logger.error('Redis SMEMBERS failed, using memory fallback', { key, error: err.message });
    }
  }

  const item = getLive(key);
  return item ? parse<string[]>(item.value) : [];
}

/**
 * Atomic counter (fixed window): the TTL is applied when the counter is created.
 * Returns the value AFTER incrementing.
 */
export async function incr(key: string, ttlInSeconds: number): Promise<number> {
  if (isRedisAvailable()) {
    try {
      const n = await redisClient.incr(key);
      if (n === 1) await redisClient.expire(key, ttlInSeconds);
      return n;
    } catch (err: any) {
      logger.error('Redis INCR failed, using memory fallback', { key, error: err.message });
    }
  }

  const item = getLive(key);
  const n = (item ? Number(item.value) : 0) + 1;
  fallbackCache.set(key, {
    value: String(n),
    expiresAt: item?.expiresAt ?? Date.now() + ttlInSeconds * 1000,
  });
  return n;
}