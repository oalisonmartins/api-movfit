import "./infra/config/load-env"

import helmet from "@fastify/helmet"
import { ValidationPipe, VersioningType } from "@nestjs/common"
import { NestFactory } from "@nestjs/core"
import { FastifyAdapter, NestFastifyApplication } from "@nestjs/platform-fastify"
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger"

import { AppModule } from "./app.module"
import { applyPublicRouteSecurity } from "./http/swagger/apply-public-route-security"
import { parseTrustProxy } from "./infra/config/parse-trust-proxy"
import { RequestIdLogger } from "./infra/logging/request-id-logger"

async function bootstrap() {
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter({ trustProxy: parseTrustProxy(process.env.TRUST_PROXY) }),
    { logger: new RequestIdLogger() },
  )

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
    const swaggerConfig = new DocumentBuilder()
      .setTitle("API Movfit")
      .setDescription("Documentação - Saas Movfit")
      .setVersion("1.0")
      .addBearerAuth()
      .addSecurityRequirements("bearer")
      .build()

    const documentFactory = applyPublicRouteSecurity(SwaggerModule.createDocument(app, swaggerConfig))
    SwaggerModule.setup("docs", app, documentFactory)
  }

  await app.register(helmet)
  await app.listen(Number(process.env.PORT), "0.0.0.0")
}
bootstrap()
