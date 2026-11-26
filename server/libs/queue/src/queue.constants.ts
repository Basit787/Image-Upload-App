export const BIN_QUEUE = 'bin';
export const PURGE_EXPIRED_JOB = 'purge-expired';

// Hourly by default; BIN_PURGE_CRON overrides it (e.g. "* * * * *" to test).
export const PURGE_CRON = process.env.BIN_PURGE_CRON ?? '0 * * * *';
