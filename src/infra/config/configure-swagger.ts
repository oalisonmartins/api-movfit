import { NestFastifyApplication } from "@nestjs/platform-fastify"
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger"
import { applyPublicRouteSecurity } from "src/http/swagger/apply-public-route-security"

export function configureSwagger(app: NestFastifyApplication) {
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
