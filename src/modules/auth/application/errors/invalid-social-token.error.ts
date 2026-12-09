import { UnauthorizedError } from "src/shared/errors/unauthorized.error"

export class InvalidSocialTokenError extends UnauthorizedError {
  readonly code = "INVALID_SOCIAL_TOKEN"

  constructor(options?: ErrorOptions) {
    super("Não foi possível validar o login social. Tente novamente.", options)
  }
}
