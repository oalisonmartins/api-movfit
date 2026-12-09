import { AuthorizationError } from "src/shared/errors/authorization.error"

export class SocialEmailNotVerifiedError extends AuthorizationError {
  readonly code = "SOCIAL_EMAIL_NOT_VERIFIED"

  constructor() {
    super("O provedor não confirmou o e-mail desta conta. Use outra forma de login.")
  }
}
