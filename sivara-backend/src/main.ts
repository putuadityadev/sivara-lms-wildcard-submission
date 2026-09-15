import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe, ClassSerializerInterceptor } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ResponseInterceptor } from './common/interceptors/response.interceptor';
import { GlobalExceptionFilter } from './common/filters/global-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  // CORS Configuration with multi-tenant support
  app.enableCors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps or curl requests)
      if (!origin) {
        return callback(null, true);
      }

      // Define allowed origins based on environment
      const allowedOrigins: RegExp[] = [];

      if (process.env.NODE_ENV === 'production') {
        allowedOrigins.push(
          /^https:\/\/([a-z0-9-]+\.)?sivara\.id$/,
          /^https:\/\/www\.sivara\.id$/,
        );
      } else if (process.env.NODE_ENV === 'staging') {
        // Staging: Allow all subdomains of staging.seviraku.cloud
        allowedOrigins.push(
          /^https:\/\/([a-z0-9-]+\.)?staging\.seviraku\.cloud$/,
        );
      } else {
        // Development: Allow localhost and all subdomains
        allowedOrigins.push(
          /^http:\/\/localhost:3000$/,
          /^http:\/\/localhost:3001$/, // Bull Board dashboard (self-origin)
          /^http:\/\/127\.0\.0\.1:3000$/,
          /^http:\/\/127\.0\.0\.1:3001$/,
          /^http:\/\/([a-z0-9-]+\.)?localhost:3000$/,
          /^https:\/\/.*\.ngrok-free\.app$/,
        );
      }

      // Check if origin matches any allowed pattern
      const isAllowed = allowedOrigins.some((pattern) => pattern.test(origin));

      if (isAllowed) {
        callback(null, true);
      } else {
        console.warn(`CORS: Blocked origin: ${origin}`);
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
      'X-Tenant-Context', // Tenant context header
      'X-Academic-Year-Id', // Academic year scoping header
    ],
    credentials: true,
    optionsSuccessStatus: 200,
  });

  // Serve static files from uploads directory
  app.useStaticAssets(join(__dirname, '..', 'uploads'), {
    prefix: '/uploads/',
  });

  // Global prefix for API routes (exclude admin dashboard routes)
  app.setGlobalPrefix('api', {
    exclude: ['admin/(.*)'],
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: false,
      transform: true,
    }),
  );

  app.useGlobalInterceptors(
    new ClassSerializerInterceptor(app.get(Reflector)),
    new ResponseInterceptor(),
  );

  app.useGlobalFilters(new GlobalExceptionFilter());

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Sevira LMS API')
    .setDescription('API documentation')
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

  const port = process.env.PORT || 3001;
  await app.listen(port, '0.0.0.0');

  console.log(`Application is running on: http://localhost:${port}`);
  console.log(`Swagger UI: http://localhost:${port}/api/docs`);
  console.log(`Swagger JSON: http://localhost:${port}/api/docs-json`);
}
bootstrap();
