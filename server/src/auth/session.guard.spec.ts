import { type ExecutionContext, UnauthorizedException } from '@nestjs/common';
import type { Auth } from './auth.js';
import { type AuthedRequest, SessionGuard } from './session.guard.js';

const contextFor = (req: Partial<AuthedRequest>) =>
  ({
    switchToHttp: () => ({ getRequest: () => req }),
  }) as unknown as ExecutionContext;

describe('SessionGuard', () => {
  const getSession = vi.fn();
  const guard = new SessionGuard({ api: { getSession } } as unknown as Auth);

  beforeEach(() => getSession.mockReset());

  it('rejects a request without a better-auth session', async () => {
    getSession.mockResolvedValue(null);

    await expect(
      guard.canActivate(contextFor({ headers: {} })),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('attaches the session user to the request', async () => {
    const user = { id: 'user-1' };
    const session = { id: 'session-1' };
    getSession.mockResolvedValue({ user, session });
    const req: Partial<AuthedRequest> = { headers: {} };

    await expect(guard.canActivate(contextFor(req))).resolves.toBe(true);
    expect(req.user).toBe(user);
    expect(req.session).toBe(session);
  });
});
