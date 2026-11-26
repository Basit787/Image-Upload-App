import { createKey, StorageService, toHttpException } from '@app/common';
import { DB, type Database, user } from '@app/db';
import {
  Inject,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { eq } from 'drizzle-orm';
import type { User } from './entities/user.entity.js';

// Uploaded avatars are stored in user.image as an S3 key under this prefix;
// any other value (e.g. an external URL) is passed through untouched.
const AVATAR_PREFIX = 'avatars/';

const isAvatarKey = (image: string | null | undefined): image is string =>
  Boolean(image?.startsWith(AVATAR_PREFIX));

@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);

  constructor(
    @Inject(DB) private readonly db: Database,
    private readonly storage: StorageService,
  ) {}

  async findAll(): Promise<User[]> {
    try {
      return await this.db.select().from(user);
    } catch (error) {
      throw toHttpException(error, 'Failed to load users', this.logger);
    }
  }

  async findOne(id: string): Promise<User> {
    try {
      const [found] = await this.db.select().from(user).where(eq(user.id, id));
      if (!found) throw new NotFoundException('User not found');
      return found;
    } catch (error) {
      throw toHttpException(error, 'Failed to load the user', this.logger);
    }
  }

  async withAvatarUrl<T extends { image?: string | null }>(account: T) {
    try {
      if (!isAvatarKey(account.image)) return account;
      return { ...account, image: await this.storage.signedUrl(account.image) };
    } catch (error) {
      throw toHttpException(
        error,
        'Failed to load the profile photo',
        this.logger,
      );
    }
  }

  async setAvatar(userId: string, file: Express.Multer.File) {
    try {
      const key = `${AVATAR_PREFIX}${userId}/${createKey(file.originalname)}`;
      await this.storage.put(key, file.buffer, file.mimetype);

      const previous = await this.currentImage(userId);
      await this.db
        .update(user)
        .set({ image: key, updatedAt: new Date() })
        .where(eq(user.id, userId));
      if (isAvatarKey(previous)) await this.storage.delete(previous);

      return await this.storage.signedUrl(key);
    } catch (error) {
      throw toHttpException(
        error,
        'Failed to update the profile photo',
        this.logger,
      );
    }
  }

  async removeAvatar(userId: string) {
    try {
      const previous = await this.currentImage(userId);
      await this.db
        .update(user)
        .set({ image: null, updatedAt: new Date() })
        .where(eq(user.id, userId));
      if (isAvatarKey(previous)) await this.storage.delete(previous);
    } catch (error) {
      throw toHttpException(
        error,
        'Failed to remove the profile photo',
        this.logger,
      );
    }
  }

  private async currentImage(userId: string) {
    const [row] = await this.db
      .select({ image: user.image })
      .from(user)
      .where(eq(user.id, userId));
    return row?.image;
  }
}
