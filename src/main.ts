import "dotenv/config"

import helmet from "@fastify/helmet"
import { ValidationPipe, VersioningType } from "@nestjs/common"
import { NestFactory } from "@nestjs/core"
import { FastifyAdapter, NestFastifyApplication } from "@nestjs/platform-fastify"
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger"

import { AppModule } from "./app.module"

async function bootstrap() {
  const app = await NestFactory.create<NestFastifyApplication>(AppModule, new FastifyAdapter())

  app.enableCors({
    origin: "*",
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    credentials: true,
  })

  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: "1",
  })

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  )

  const swaggerConfig = new DocumentBuilder()
    .setTitle("API Movfit")
    .setDescription("Documentação - Saas Movfit")
    .setVersion("1.0")
    .addBearerAuth()
    .build()

  const documentFactory = SwaggerModule.createDocument(app, swaggerConfig)
  SwaggerModule.setup("docs", app, documentFactory)

  await app.register(helmet)
  await app.listen(process.env.PORT ?? 4949)
}
bootstrap()
