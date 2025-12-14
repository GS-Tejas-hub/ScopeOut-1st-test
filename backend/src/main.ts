import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.enableCors({
    origin: [
      "https://scopeout.co",
      "https://www.scopeout.co",
      "https://scopeout-b9b80.web.app",
      "https://scopeout-b9b80.firebaseapp.com",
      "http://localhost:5173",
      "http://localhost:5174"
    ],
    methods: "GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS",
    allowedHeaders: [
      "Content-Type",
      "Authorization",
      "Accept",
      "Origin",
      "X-Requested-With"
    ],
    exposedHeaders: ["Authorization"],
    credentials: true,
  });

  app.setGlobalPrefix('api');
  app.useGlobalPipes(new ValidationPipe());


  // Cloud Run requires port from env & 0.0.0.0 binding
  const port = process.env.PORT || 8080;

  await app.listen(port, '0.0.0.0');
  console.log(`NestJS is running on port: ${port}`);
}

bootstrap();
