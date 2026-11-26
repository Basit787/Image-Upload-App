import type { Auth } from '../auth.js';

export type AuthSession = Auth['$Infer']['Session'];
export type AuthUser = AuthSession['user'];
