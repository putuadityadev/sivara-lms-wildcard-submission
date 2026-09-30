// Ensure application timezone defaults to Asia/Makassar (WITA / UTC+8) for school schedules
process.env.TZ = process.env.TZ || 'Asia/Makassar';

import { NestFactory, Reflector } from "@nestjs/core";
import { AppModule } from './app.module';
import {
  ValidationPipe,
  ClassSerializerInterceptor,
  Logger,
} from '@nestjs/common';
import { NestExpressApplication } from '@nestjs/platform-express';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ResponseInterceptor } from './common/interceptors/response.interceptor';
import { GlobalExceptionFilter } from './common/filters/global-exception.filter';
import helmet from 'helmet';

async function bootstrap() {
  const logger = new Logger('Bootstrap');
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  // Trust reverse proxy (Traefik / Dokploy / Nginx) for accurate client IP in X-Forwarded-For
  app.set('trust proxy', 1);

  const isProduction = process.env.NODE_ENV === 'production';

  // Graceful shutdown hooks — ensures in-flight requests complete on SIGTERM/SIGINT
  app.enableShutdownHooks();

  // HTTP Security Headers via helmet
  app.use(
    helmet({
      contentSecurityPolicy: isProduction ? undefined : false, // Disable CSP in dev for hot-reload
      crossOriginEmbedderPolicy: false, // Allow loading external resources (R2 files)
    }),
  );

  // CORS Configuration with multi-tenant support
  app.enableCors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps or curl requests)
      if (!origin) {
        return callback(null, true);
      }

      // Define allowed origins based on environment
      const allowedOrigins: RegExp[] = [];

      if (isProduction) {
        allowedOrigins.push(
          /^https:\/\/([a-z0-9-]+\.)?sivara\.id$/,
          /^https:\/\/www\.sivara\.id$/,
        );
      } else if (process.env.NODE_ENV === 'staging') {
        allowedOrigins.push(
          /^https:\/\/([a-z0-9-]+\.)?staging\.seviraku\.cloud$/,
        );
      } else {
        // Development: Allow localhost and all subdomains
        allowedOrigins.push(
          /^http:\/\/localhost:3000$/,
          /^http:\/\/localhost:3001$/,
          /^http:\/\/127\.0\.0\.1:3000$/,
          /^http:\/\/127\.0\.0\.1:3001$/,
          /^http:\/\/([a-z0-9-]+\.)?localhost:3000$/,
          /^https:\/\/.*\.ngrok-free\.app$/,
        );
      }

      const isAllowed = allowedOrigins.some((pattern) => pattern.test(origin));

      if (isAllowed) {
        callback(null, true);
      } else {
        logger.warn(`CORS: Blocked origin: ${origin}`);
        callback(new Error('Not allowed by CORS'));
      }
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: [
      'Origin',
      'X-Requested-With',
      'Content-Type',
      'Accept',
      'Authorization',
      'Cache-Control',
      'X-Tenant-Context',
      'X-Academic-Year-Id',
    ],
    credentials: true,
    optionsSuccessStatus: 200,
  });

  // Global prefix for API routes (exclude admin dashboard routes)
  app.setGlobalPrefix('api', {
    exclude: ['admin/(.*)'],
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: false, // Safely strip unwhitelisted properties instead of throwing 400 Bad Request
      transform: true,
    }),
  );

  app.useGlobalInterceptors(
    new ClassSerializerInterceptor(app.get(Reflector)),
    new ResponseInterceptor(),
  );

  app.useGlobalFilters(new GlobalExceptionFilter());

  // Swagger — only enabled in non-production environments
  if (!isProduction) {
    const swaggerConfig = new DocumentBuilder()
      .setTitle('Sivara LMS API')
      .setDescription('Learning Management System API Documentation')
      .setVersion('1.0')
      .addBearerAuth(
        {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          in: 'header',
        },
        'access-token',
      )
      .build();

    const swaggerDocument = SwaggerModule.createDocument(app, swaggerConfig);
    SwaggerModule.setup('api/docs', app, swaggerDocument, {
      swaggerOptions: { persistAuthorization: true },
    });

    logger.log('Swagger UI enabled at /api/docs');
  }

  const port = process.env.PORT || 3001;
  await app.listen(port, '0.0.0.0');

  logger.log(`Application is running on: http://localhost:${port}`);
  logger.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
}
bootstrap();
