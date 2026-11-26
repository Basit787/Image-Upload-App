import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { toNodeHandler } from 'better-auth/node';
import type { Express } from 'express';
import { resolve } from 'node:path';
import { AppModule, ObserveInstrument } from './app.module.js';
import { AUTH, TRUSTED_ORIGINS, type Auth } from './auth/auth.js';

async function bootstrap() {
  // better-auth reads the raw body, so JSON parsing is registered after its handler.
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    bodyParser: false,
    instrument: ObserveInstrument,
  });
  app.enableShutdownHooks();
  app.enableCors({
    origin: TRUSTED_ORIGINS,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    exposedHeaders: ['Content-Length', 'Content-Disposition'],
    maxAge: 600,
  });

  const server: Express = app.getHttpAdapter().getInstance();
  server.all('/api/auth/{*path}', toNodeHandler(app.get<Auth>(AUTH)));
  app.useBodyParser('json');
  app.setGlobalPrefix('api');

  // Set in the Docker image: serve the built client, falling back to index.html for SPA routes.
  const clientDist = process.env.CLIENT_DIST;
  if (clientDist) {
    app.useStaticAssets(resolve(clientDist));
    server.get('/{*path}', (req, res, next) => {
      if (req.path.startsWith('/api/')) return next();
      res.sendFile(resolve(clientDist, 'index.html'));
    });
  }

  await app.listen(process.env.PORT ?? 8765);
}
await bootstrap();
