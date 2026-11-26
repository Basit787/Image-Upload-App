import { Global, Module } from '@nestjs/common';
import { DB } from '@app/db';
import { AUTH, createAuth } from './auth.js';
import { SessionGuard } from './session.guard.js';

@Global()
@Module({
  providers: [
    { provide: AUTH, inject: [DB], useFactory: createAuth },
    SessionGuard,
  ],
  exports: [AUTH, SessionGuard],
})
export class AuthModule {}
