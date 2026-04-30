import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  // caso erro de CORS
  app.enableCors();
  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
