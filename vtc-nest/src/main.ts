import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const logger = new Logger('Bootstrap');

  // ── Global validation pipe ──────────────────────────────────
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,       // strip unknown properties
      forbidNonWhitelisted: false,
      transform: true,       // auto-transform payloads to DTO instances
    }),
  );

  // ── CORS ────────────────────────────────────────────────────
  const corsOrigin = process.env.CORS_ORIGIN || '*';
  app.enableCors({
    origin: corsOrigin === '*' ? true : corsOrigin.split(',').map((o) => o.trim()),
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
    credentials: true,
  });

  // ── Global prefix ───────────────────────────────────────────
  app.setGlobalPrefix('api');

  // ── Start ───────────────────────────────────────────────────
  const port = process.env.NODE_ENV === 'production' ? (process.env.PORT || 3000) : 5000;
  await app.listen(port);
  logger.log(`VTC NestJS server running on http://localhost:${port}/api`);
  logger.log(`Frappe backend → ${process.env.FRAPPE_BASE_URL}`);
}

bootstrap();
