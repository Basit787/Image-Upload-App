import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { schema, type Database } from '@app/db';

export const AUTH = Symbol('AUTH');

// Browser origins allowed to call the API with cookies (CORS + better-auth CSRF check).
export const TRUSTED_ORIGINS = (
  process.env.CLIENT_ORIGINS ??
  'http://localhost:5173,http://localhost:4173,http://localhost:3000'
).split(',');

export const createAuth = (db: Database) =>
  betterAuth({
    database: drizzleAdapter(db, { provider: 'pg', schema }),
    emailAndPassword: { enabled: true },
    trustedOrigins: TRUSTED_ORIGINS,
    user: {
      changeEmail: { enabled: false },
      deleteUser: { enabled: true },
    },
  });

export type Auth = ReturnType<typeof createAuth>;
