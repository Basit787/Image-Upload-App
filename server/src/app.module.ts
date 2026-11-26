import { createValidationPipe } from '@app/common';
import { DbModule } from '@app/db';
import { QueueModule } from '@app/queue';
import { Logger, Module } from '@nestjs/common';
import { APP_PIPE } from '@nestjs/core';
import { createObserveModule } from '@nestjs/observe';
import { AppController } from './app.controller.js';
import { AuthModule } from './auth/auth.module.js';
import { ImagesModule } from './images/images.module.js';
import { UsersModule } from './users/users.module.js';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

// Redis-backed jobs (the 30-day bin purge) need REDIS_URL; without it (unit/e2e tests) they are skipped.
const jobModules = process.env.REDIS_URL ? [QueueModule] : [];
if (!process.env.REDIS_URL) {
  new Logger('AppModule').warn('REDIS_URL not set: bin purge job disabled');
}

@Module({
  imports: [
    ObserveModule.forRoot({
      enabled: Boolean(process.env.OBSERVE_APP_KEY),
      serviceId: 'image-gallery-server',
    }),
    DbModule,
    AuthModule,
    ImagesModule,
    UsersModule,
    ...jobModules,
  ],
  controllers: [AppController],
  providers: [{ provide: APP_PIPE, useFactory: createValidationPipe }],
})
export class AppModule {}
