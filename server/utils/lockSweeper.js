import cron from 'node-cron';
import pool from '../config/db.js';

export function startLockSweeper() {
  return cron.schedule('*/30 * * * * *', async () => {
    try {
      const [result] = await pool.query(
        `UPDATE show_seats
         SET status = 'available', locked_by = NULL, locked_until = NULL
         WHERE status = 'locked' AND locked_until < NOW()`
      );

      if (result.affectedRows > 0) {
        console.log(`[LockSweeper] Released ${result.affectedRows} expired seat lock(s)`);
      }
    } catch (error) {
      console.error('[LockSweeper] Failed to release expired seat locks:', error);
    }
  });
}
