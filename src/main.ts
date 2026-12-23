import "./infra/config/load-env"

import helmet from "@fastify/helmet"
import { NestFactory } from "@nestjs/core"
import { FastifyAdapter, NestFastifyApplication } from "@nestjs/platform-fastify"

import { AppModule } from "./app.module"
import { configureApp } from "./infra/config/configure-app"
import { parseTrustProxy } from "./infra/config/parse-trust-proxy"
import { RequestIdLogger } from "./infra/logging/request-id-logger"

async function bootstrap() {
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter({
      trustProxy: parseTrustProxy(process.env.TRUST_PROXY),
    }),
    { logger: new RequestIdLogger() },
  )

  configureApp(app)

  await app.register(helmet)
  await app.listen(Number(process.env.PORT), "0.0.0.0")
}

bootstrap()
