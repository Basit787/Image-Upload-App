import { Test, type TestingModule } from '@nestjs/testing';
import type { AuthUser } from '../auth/entities/auth-user.entity.js';
import { SessionGuard } from '../auth/session.guard.js';
import { UsersController } from './users.controller.js';
import { UsersService } from './users.service.js';

const user = { id: 'user-1', image: 'avatars/user-1/a.png' } as AuthUser;

describe('UsersController', () => {
  let controller: UsersController;
  const users = {
    withAvatarUrl: vi.fn(),
    setAvatar: vi.fn(),
    removeAvatar: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [{ provide: UsersService, useValue: users }],
    })
      .overrideGuard(SessionGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<UsersController>(UsersController);
  });

  it('returns the session user with a signed avatar URL', async () => {
    users.withAvatarUrl.mockResolvedValue({ ...user, image: 'https://signed' });

    await expect(controller.me(user)).resolves.toEqual({
      message: 'User details fetched successfully',
      result: { ...user, image: 'https://signed' },
    });
    expect(users.withAvatarUrl).toHaveBeenCalledWith(user);
  });

  it('returns the new avatar URL after an upload', async () => {
    users.setAvatar.mockResolvedValue('https://signed');
    const file = { originalname: 'a.png' } as Express.Multer.File;

    await expect(controller.uploadAvatar(user, file)).resolves.toEqual({
      message: 'Profile photo updated',
      result: { image: 'https://signed' },
    });
    expect(users.setAvatar).toHaveBeenCalledWith('user-1', file);
  });

  it('removes the avatar of the session user', async () => {
    users.removeAvatar.mockResolvedValue(undefined);

    await expect(controller.removeAvatar(user)).resolves.toEqual({
      message: 'Profile photo removed',
    });
    expect(users.removeAvatar).toHaveBeenCalledWith('user-1');
  });
});
