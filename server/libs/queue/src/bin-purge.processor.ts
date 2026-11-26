import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import type { Job } from 'bullmq';
import { BinPurgeService } from './bin-purge.service.js';
import { BIN_QUEUE, PURGE_EXPIRED_JOB } from './queue.constants.js';

@Processor(BIN_QUEUE)
export class BinPurgeProcessor extends WorkerHost {
  private readonly logger = new Logger(BinPurgeProcessor.name);

  constructor(private readonly purge: BinPurgeService) {
    super();
  }

  async process(job: Job) {
    if (job.name !== PURGE_EXPIRED_JOB) {
      throw new Error(`Unknown job "${job.name}" on queue "${BIN_QUEUE}"`);
    }
    const purged = await this.purge.purgeExpired();
    if (purged) this.logger.log(`Purged ${purged} image(s) from the bin`);
    return { purged };
  }
}
