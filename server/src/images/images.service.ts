import {
  Inject,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { and, desc, eq, inArray, isNotNull, isNull } from 'drizzle-orm';
import {
  BIN_RETENTION_DAYS,
  createKey,
  DAY_MS,
  getMb,
  StorageService,
  toHttpException,
} from '@app/common';
import { DB, type Database, imageTable } from '@app/db';
import type {
  BinImage,
  Image,
  ImageWithUrl,
} from './entities/image.entity.js';

@Injectable()
export class ImagesService {
  private readonly logger = new Logger(ImagesService.name);

  constructor(
    @Inject(DB) private readonly db: Database,
    private readonly storage: StorageService,
  ) {}

  async upload(userId: string, file: Express.Multer.File) {
    const key = createKey(file.originalname);
    try {
      await this.storage.put(key, file.buffer, file.mimetype);
    } catch (error) {
      throw toHttpException(error, 'Failed to store the image', this.logger);
    }

    try {
      const [image] = await this.db
        .insert(imageTable)
        .values({
          key,
          userId,
          name: file.originalname,
          type: file.mimetype,
          size: getMb(file.size),
        })
        .returning();
      return image;
    } catch (error) {
      await this.storage.delete(key).catch(() => undefined);
      throw toHttpException(error, 'Failed to save the image', this.logger);
    }
  }

  async listActive(userId: string): Promise<ImageWithUrl[]> {
    try {
      const images = await this.db
        .select()
        .from(imageTable)
        .where(
          and(eq(imageTable.userId, userId), isNull(imageTable.deletedAt)),
        )
        .orderBy(desc(imageTable.createdAt));
      return await this.withUrls(images);
    } catch (error) {
      throw toHttpException(error, 'Failed to load images', this.logger);
    }
  }

  async listBin(userId: string): Promise<BinImage[]> {
    try {
      const images = await this.db
        .select()
        .from(imageTable)
        .where(
          and(eq(imageTable.userId, userId), isNotNull(imageTable.deletedAt)),
        )
        .orderBy(desc(imageTable.deletedAt));

      const withUrls = await this.withUrls(images);
      return withUrls.map((image) => ({
        ...image,
        purgeAt: new Date(
          image.deletedAt!.getTime() + BIN_RETENTION_DAYS * DAY_MS,
        ),
      }));
    } catch (error) {
      throw toHttpException(error, 'Failed to load the bin', this.logger);
    }
  }

  async moveToBin(userId: string, id: string) {
    try {
      const [image] = await this.db
        .update(imageTable)
        .set({ deletedAt: new Date() })
        .where(and(this.owned(userId, id), isNull(imageTable.deletedAt)))
        .returning();
      if (!image) throw new NotFoundException('Image not found');
      return image;
    } catch (error) {
      throw toHttpException(
        error,
        'Failed to move the image to the bin',
        this.logger,
      );
    }
  }

  async restore(userId: string, id: string) {
    try {
      const [image] = await this.db
        .update(imageTable)
        .set({ deletedAt: null })
        .where(and(this.owned(userId, id), isNotNull(imageTable.deletedAt)))
        .returning();
      if (!image) throw new NotFoundException('Image not found in bin');
      return image;
    } catch (error) {
      throw toHttpException(error, 'Failed to restore the image', this.logger);
    }
  }

  async deleteForever(userId: string, id: string) {
    try {
      const [image] = await this.db
        .delete(imageTable)
        .where(this.owned(userId, id))
        .returning();
      if (!image) throw new NotFoundException('Image not found');
      await this.storage.delete(image.key);
      return image;
    } catch (error) {
      throw toHttpException(error, 'Failed to delete the image', this.logger);
    }
  }

  async restoreMany(userId: string, ids: string[]) {
    try {
      const images = await this.db
        .update(imageTable)
        .set({ deletedAt: null })
        .where(this.inBin(userId, ids))
        .returning({ id: imageTable.id });
      return images.length;
    } catch (error) {
      throw toHttpException(error, 'Failed to restore images', this.logger);
    }
  }

  async deleteManyForever(userId: string, ids: string[]) {
    try {
      const images = await this.db
        .delete(imageTable)
        .where(this.inBin(userId, ids))
        .returning({ key: imageTable.key });
      await this.storage.deleteMany(images.map((image) => image.key));
      return images.length;
    } catch (error) {
      throw toHttpException(error, 'Failed to delete images', this.logger);
    }
  }

  async emptyBin(userId: string) {
    try {
      const images = await this.db
        .delete(imageTable)
        .where(
          and(eq(imageTable.userId, userId), isNotNull(imageTable.deletedAt)),
        )
        .returning({ key: imageTable.key });
      await this.storage.deleteMany(images.map((image) => image.key));
      return images.length;
    } catch (error) {
      throw toHttpException(error, 'Failed to empty the bin', this.logger);
    }
  }

  async deleteAll(userId: string) {
    try {
      const images = await this.db
        .delete(imageTable)
        .where(eq(imageTable.userId, userId))
        .returning({ key: imageTable.key });
      if (!images.length) {
        throw new NotFoundException('No images found for the user');
      }
      await this.storage.deleteMany(images.map((image) => image.key));
      return images.length;
    } catch (error) {
      throw toHttpException(error, 'Failed to delete images', this.logger);
    }
  }

  async getForDownload(userId: string, id: string) {
    try {
      const [image] = await this.db
        .select()
        .from(imageTable)
        .where(this.owned(userId, id));
      if (!image) throw new NotFoundException('Image not found');
      return { image, object: await this.storage.get(image.key) };
    } catch (error) {
      throw toHttpException(
        error,
        'Failed to download the image',
        this.logger,
      );
    }
  }

  // Bulk actions only touch the caller's images that are actually in the bin.
  private inBin(userId: string, ids: string[]) {
    return and(
      eq(imageTable.userId, userId),
      inArray(imageTable.id, ids),
      isNotNull(imageTable.deletedAt),
    );
  }

  private owned(userId: string, id: string) {
    return and(eq(imageTable.id, id), eq(imageTable.userId, userId));
  }

  private withUrls(images: Image[]): Promise<ImageWithUrl[]> {
    return Promise.all(
      images.map(async (image) => ({
        ...image,
        url: await this.storage.signedUrl(image.key),
      })),
    );
  }
}
