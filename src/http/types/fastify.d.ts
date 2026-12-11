import "fastify"

import { AuthUser } from "./auth-user.type"

declare module "fastify" {
  interface FastifyRequest {
    user?: AuthUser
  }
}
