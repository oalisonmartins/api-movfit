import { InternalServerError } from "src/shared/errors/internal-server.error"

export class SocialProviderNotConfiguredError extends InternalServerError {
  readonly code = "SOCIAL_PROVIDER_NOT_CONFIGURED"

  constructor() {
    super("Login social indisponível no momento.")
  }
}
