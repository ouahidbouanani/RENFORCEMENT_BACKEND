/**
 * Point d'entrée de l'application
 */

import 'dotenv/config';
import { LogLevel, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import * as cookieParser from 'cookie-parser';
import { AppModule } from './app.module';

async function bootstrap() {
  const logLevel = (process.env.LOG_LEVEL || '').toLowerCase();
  const logger: LogLevel[] =
    logLevel === 'debug'
      ? ['error', 'warn', 'log', 'debug', 'verbose']
      : logLevel === 'verbose'
        ? ['error', 'warn', 'log', 'verbose']
        : logLevel === 'log'
          ? ['error', 'warn', 'log']
          : ['error', 'warn'];

  const app = await NestFactory.create(AppModule, { logger });

  // Middleware
  app.use(cookieParser());
  app.enableCors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
  });

  // Global validation
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );

  const port = Number(process.env.PORT || 3001);
  await app.listen(port);

  // eslint-disable-next-line no-console
  console.log(`🚀 API running on http://localhost:${port}`);
}

void bootstrap();
