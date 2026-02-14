import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import helmet from 'helmet';
import * as compression from 'compression';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const logger = new Logger('Bootstrap');

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // CORS Configuration
  app.enableCors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    allowedHeaders: 'Content-Type,Authorization,X-Request-ID',
  });

  // Security
  app.use(helmet());
  app.use(compression());

  // Swagger Documentation
  const config = new DocumentBuilder()
    .setTitle('Vendo API')
    .setDescription('Tunisian FinTech Digital Asset Marketplace API')
    .setVersion('1.0.0')
    .addBearerAuth()
    .addApiKey({ type: 'apiKey', name: 'X-API-Key', in: 'header' })
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  const port = parseInt(process.env.BACKEND_PORT || '3001', 10);
  await app.listen(port);

  logger.log(`
  ╔═══════════════════════════════════════════════════════════════╗
  ║         VENDO API SERVER STARTED SUCCESSFULLY               ║
  ║                                                               ║
  ║  Environment: ${process.env.NODE_ENV || 'development'}                     ║
  ║  Port: ${port}                                                  ║
  ║  API Docs: http://localhost:${port}/api/docs                ║
  ║                                                               ║
  ║  Marketplace DB: ${process.env.DATABASE_MARKETPLACE_URL?.split('/').pop() || 'N/A'}
  ║  Vault DB: ${process.env.DATABASE_VAULT_URL?.split('/').pop() || 'N/A'}              ║
  ║                                                               ║
  ║  Payment Gateways:                                            ║
  ║  - Clictopay: ${process.env.CLICTOPAY_ENABLED === 'true' ? 'ENABLED' : 'DISABLED'}                     ║
  ║  - Flouci: ${process.env.FLOUCI_ENABLED === 'true' ? 'ENABLED' : 'DISABLED'}                       ║
  ║  - Manual/USSD: ENABLED                                      ║
  ║                                                               ║
  ╚═══════════════════════════════════════════════════════════════╝
  `);
}

bootstrap().catch((err) => {
  console.error('Failed to bootstrap application:', err);
  process.exit(1);
});
