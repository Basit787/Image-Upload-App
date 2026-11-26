import { CommonModule } from '@app/common';
import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import type { Redis } from 'ioredis';
import { BinPurgeProcessor } from './bin-purge.processor.js';
import { BinPurgeScheduler } from './bin-purge.scheduler.js';
import { BinPurgeService } from './bin-purge.service.js';
import { BIN_QUEUE } from './queue.constants.js';
import { REDIS, RedisModule } from './redis.module.js';

const queues = BullModule.registerQueue({ name: BIN_QUEUE });

@Module({
  imports: [
    BullModule.forRootAsync({
      imports: [RedisModule],
      inject: [REDIS],
      useFactory: (redis: Redis) => ({ connection: redis }),
    }),
    queues,
    CommonModule,
  ],
  providers: [BinPurgeService, BinPurgeProcessor, BinPurgeScheduler],
  exports: [queues, BinPurgeService],
})
export class QueueModule {}
