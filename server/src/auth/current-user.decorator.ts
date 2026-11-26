import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import type { AuthUser } from './entities/auth-user.entity.js';
import type { AuthedRequest } from './session.guard.js';

/** The signed-in user; only valid behind SessionGuard. */
export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): AuthUser =>
    ctx.switchToHttp().getRequest<AuthedRequest>().user,
);
