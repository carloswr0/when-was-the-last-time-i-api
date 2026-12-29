import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import type { NestExpressApplication } from "@nestjs/platform-express";
import { AppModule } from "./app.module.ts";
import ENVIRONTMENT from "./config/environment.config.ts";

// Vercel also starts the API from this file
async function bootstrap(): Promise<void> {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    cors: true,
    bodyParser: false,
  });
  app.useBodyParser("json");
  app.setGlobalPrefix("api");
  await app.listen(ENVIRONTMENT.PORT ?? 3000);
}

void bootstrap();
