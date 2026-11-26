import { BIN_RETENTION_DAYS, DAY_MS, StorageService } from '@app/common';
import { DB, type Database, imageTable } from '@app/db';
import { Inject, Injectable } from '@nestjs/common';
import { lt } from 'drizzle-orm';

@Injectable()
export class BinPurgeService {
  constructor(
    @Inject(DB) private readonly db: Database,
    private readonly storage: StorageService,
  ) {}

  // Deletes rows first, then their objects; throws so the job is retried.
  async purgeExpired() {
    const cutoff = new Date(Date.now() - BIN_RETENTION_DAYS * DAY_MS);
    const images = await this.db
      .delete(imageTable)
      .where(lt(imageTable.deletedAt, cutoff))
      .returning({ key: imageTable.key });
    await this.storage.deleteMany(images.map((image) => image.key));
    return images.length;
  }
}
