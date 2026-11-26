import {
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';
import type { AuthUser } from '../auth/entities/auth-user.entity.js';
import { SessionGuard } from '../auth/session.guard.js';
import { ImagesController } from './images.controller.js';
import { ImagesService } from './images.service.js';

const user = { id: 'user-1' } as AuthUser;

describe('ImagesController', () => {
  let controller: ImagesController;
  const images = {
    listActive: vi.fn(),
    moveToBin: vi.fn(),
    restoreMany: vi.fn(),
    emptyBin: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ImagesController],
      providers: [{ provide: ImagesService, useValue: images }],
    })
      .overrideGuard(SessionGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<ImagesController>(ImagesController);
  });

  it("lists the session user's gallery as { message, result }", async () => {
    images.listActive.mockResolvedValue([{ id: 'img-1' }]);

    await expect(controller.findAll(user)).resolves.toEqual({
      message: 'Images fetched successfully',
      result: [{ id: 'img-1' }],
    });
    expect(images.listActive).toHaveBeenCalledWith('user-1');
  });

  it('moves an image to the bin for the session user only', async () => {
    images.moveToBin.mockResolvedValue({ id: 'img-1' });

    await expect(controller.moveToBin(user, 'img-1')).resolves.toEqual({
      message: 'Image moved to bin',
      result: { id: 'img-1' },
    });
    expect(images.moveToBin).toHaveBeenCalledWith('user-1', 'img-1');
  });

  it('returns the restored count as { message, count }', async () => {
    images.restoreMany.mockResolvedValue(2);

    await expect(
      controller.restoreMany(user, { ids: ['img-1', 'img-2'] }),
    ).resolves.toEqual({ message: 'Images restored', count: 2 });
    expect(images.restoreMany).toHaveBeenCalledWith('user-1', [
      'img-1',
      'img-2',
    ]);
  });

  it('passes Nest exceptions from the service through unchanged', async () => {
    images.moveToBin.mockRejectedValue(new NotFoundException('Image not found'));

    await expect(controller.moveToBin(user, 'img-1')).rejects.toThrow(
      new NotFoundException('Image not found'),
    );
  });

  it('turns unexpected errors into a 500 with a readable message', async () => {
    images.listActive.mockRejectedValue(new Error('connection reset'));

    await expect(controller.findAll(user)).rejects.toThrow(
      new InternalServerErrorException('Failed to load images'),
    );
  });

  it('empties the bin and reports the count', async () => {
    images.emptyBin.mockResolvedValue(3);

    await expect(controller.emptyBin(user)).resolves.toEqual({
      message: 'Bin emptied',
      count: 3,
    });
  });
});
