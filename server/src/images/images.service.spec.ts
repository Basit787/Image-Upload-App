import { StorageService } from '@app/common';
import { DB } from '@app/db';
import {
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';
import { ImagesService } from './images.service.js';

// Minimal stand-in for a Drizzle query chain that resolves at `.returning()`.
const query = (result: unknown) => {
  const chain: Record<string, unknown> = {};
  for (const method of ['set', 'values', 'where']) {
    chain[method] = vi.fn(() => chain);
  }
  chain.returning = vi.fn(() =>
    result instanceof Error ? Promise.reject(result) : Promise.resolve(result),
  );
  return chain;
};

const file = {
  originalname: 'cat.png',
  mimetype: 'image/png',
  size: 1024,
  buffer: Buffer.from('png'),
} as Express.Multer.File;

describe('ImagesService', () => {
  let service: ImagesService;
  const db = { insert: vi.fn(), update: vi.fn(), delete: vi.fn() };
  const storage = {
    put: vi.fn(),
    delete: vi.fn(),
    deleteMany: vi.fn(),
    signedUrl: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    storage.delete.mockResolvedValue(undefined);
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ImagesService,
        { provide: DB, useValue: db },
        { provide: StorageService, useValue: storage },
      ],
    }).compile();

    service = module.get<ImagesService>(ImagesService);
  });

  it('removes the uploaded object when the row insert fails', async () => {
    storage.put.mockResolvedValue(undefined);
    db.insert.mockReturnValue(query(new Error('insert failed')));

    await expect(service.upload('user-1', file)).rejects.toThrow(
      new InternalServerErrorException('Failed to save the image'),
    );
    const [key] = storage.put.mock.calls[0] as [string];
    expect(storage.delete).toHaveBeenCalledWith(key);
  });

  it('throws NotFound when moving an image the user does not own', async () => {
    db.update.mockReturnValue(query([]));

    await expect(service.moveToBin('user-1', 'img-1')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('deletes rows first, then the returned objects', async () => {
    db.delete.mockReturnValue(query([{ key: 'a' }, { key: 'b' }]));

    await expect(
      service.deleteManyForever('user-1', ['img-1', 'img-2']),
    ).resolves.toBe(2);
    expect(storage.deleteMany).toHaveBeenCalledWith(['a', 'b']);
  });
});
