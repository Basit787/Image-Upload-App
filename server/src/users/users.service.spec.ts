import { StorageService } from '@app/common';
import { DB } from '@app/db';
import { Test, type TestingModule } from '@nestjs/testing';
import { UsersService } from './users.service.js';

// Stand-in for Drizzle's select().from().where() and update().set().where() chains.
const db = {
  select: vi.fn(),
  update: vi.fn(),
};

const selectReturning = (rows: unknown[]) => ({
  from: () => ({ where: () => Promise.resolve(rows) }),
});

const updateChain = () => ({
  set: () => ({ where: () => Promise.resolve() }),
});

describe('UsersService', () => {
  let service: UsersService;
  const storage = { signedUrl: vi.fn(), delete: vi.fn() };

  beforeEach(async () => {
    vi.clearAllMocks();
    db.update.mockReturnValue(updateChain());
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        { provide: DB, useValue: db },
        { provide: StorageService, useValue: storage },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  it('signs avatars stored under avatars/', async () => {
    storage.signedUrl.mockResolvedValue('https://signed');

    await expect(
      service.withAvatarUrl({ image: 'avatars/user-1/a.png' }),
    ).resolves.toEqual({ image: 'https://signed' });
  });

  it('passes other image values through untouched', async () => {
    const account = { image: 'https://example.com/photo.png' };

    await expect(service.withAvatarUrl(account)).resolves.toBe(account);
    expect(storage.signedUrl).not.toHaveBeenCalled();
  });

  it('deletes the previous avatar object when removing it', async () => {
    db.select.mockReturnValue(
      selectReturning([{ image: 'avatars/user-1/a.png' }]),
    );

    await service.removeAvatar('user-1');
    expect(storage.delete).toHaveBeenCalledWith('avatars/user-1/a.png');
  });

  it('keeps an external image when removing the avatar', async () => {
    db.select.mockReturnValue(
      selectReturning([{ image: 'https://example.com/photo.png' }]),
    );

    await service.removeAvatar('user-1');
    expect(storage.delete).not.toHaveBeenCalled();
  });
});
