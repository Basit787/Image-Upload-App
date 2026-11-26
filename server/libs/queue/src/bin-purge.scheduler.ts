import { InjectQueue } from '@nestjs/bullmq';
import {
  Injectable,
  Logger,
  type OnApplicationBootstrap,
} from '@nestjs/common';
import { Queue } from 'bullmq';
import { BIN_QUEUE, PURGE_CRON, PURGE_EXPIRED_JOB } from './queue.constants.js';

@Injectable()
export class BinPurgeScheduler implements OnApplicationBootstrap {
  private readonly logger = new Logger(BinPurgeScheduler.name);

  constructor(@InjectQueue(BIN_QUEUE) private readonly queue: Queue) {}

  // Upsert is idempotent, so every instance can call it and Redis keeps one schedule.
  async onApplicationBootstrap() {
    await this.queue.upsertJobScheduler(
      PURGE_EXPIRED_JOB,
      { pattern: PURGE_CRON },
      {
        name: PURGE_EXPIRED_JOB,
        opts: {
          attempts: 3,
          backoff: { type: 'exponential', delay: 60_000 },
          removeOnComplete: 100,
          removeOnFail: 500,
        },
      },
    );
    this.logger.log(`Bin purge scheduled with cron "${PURGE_CRON}"`);
  }
}
