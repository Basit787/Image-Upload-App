import type { user } from '@app/db';

export type User = typeof user.$inferSelect;
