import db from '../config/db';
import logger from '../common/utils/logger';

export const UNVERIFIED_ACCOUNT_MAX_AGE_HOURS = 24;
export const CLEANUP_INTERVAL_MS = 60 * 60 * 1000; // Every 1 hour

/**
 * Deletes accounts with is_verified = false older than 24h,
 * so unverified accounts do not hold phone numbers or emails indefinitely.
 */
export async function cleanupAbandonedSignups(): Promise<number> {
  try {
    return await db.transaction(async (trx) => {
      // Find candidate unverified user IDs older than constant age
      const expiredUsers = await trx('users')
        .where('is_verified', false)
        .andWhereRaw(`created_at < NOW() - INTERVAL '${UNVERIFIED_ACCOUNT_MAX_AGE_HOURS} hours'`)
        .select('id');

      if (!expiredUsers || expiredUsers.length === 0) {
        return 0;
      }

      const userIds = expiredUsers.map((u: any) => u.id).filter(Boolean);

      // Clean up dependent patient record if created at signup (FK RESTRICT)
      await trx('patients').whereIn('user_id', userIds).delete();

      // Delete the users
      const deletedCount = await trx('users').whereIn('id', userIds).delete();

      logger.info(
        `[CleanupWorker] Purged ${deletedCount} unverified account(s) older than ${UNVERIFIED_ACCOUNT_MAX_AGE_HOURS}h`,
      );
      return deletedCount;
    });
  } catch (err: any) {
    logger.error(`[CleanupWorker] Error cleaning up abandoned signups: ${err.message}`);
    return 0;
  }
}

let cleanupTimer: NodeJS.Timeout | null = null;

export const startUnverifiedCleanupWorker = (intervalMs = CLEANUP_INTERVAL_MS): NodeJS.Timeout => {
  // Run once on start
  cleanupAbandonedSignups().catch((err) => {
    logger.error(`[CleanupWorker] Initial execution error: ${err.message}`);
  });

  if (cleanupTimer) {
    clearInterval(cleanupTimer);
  }

  cleanupTimer = setInterval(() => {
    cleanupAbandonedSignups().catch((err) => {
      logger.error(`[CleanupWorker] Scheduled execution error: ${err.message}`);
    });
  }, intervalMs);

  cleanupTimer.unref();
  return cleanupTimer;
};

export const stopUnverifiedCleanupWorker = (): void => {
  if (cleanupTimer) {
    clearInterval(cleanupTimer);
    cleanupTimer = null;
  }
};
