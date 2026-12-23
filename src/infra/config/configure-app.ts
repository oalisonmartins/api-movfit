import { ValidationPipe, VersioningType } from "@nestjs/common"
import { NestFastifyApplication } from "@nestjs/platform-fastify"
import { configureSwagger } from "./configure-swagger"

export function configureApp(app: NestFastifyApplication) {
  app.enableShutdownHooks()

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

  if (process.env.NODE_ENV !== "production") {
    configureSwagger(app)
  }
}
