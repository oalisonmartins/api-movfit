import { TooManyRequestsError } from "src/shared/errors/too-many-requests.error"

export class RateLimitExceededError extends TooManyRequestsError {
  readonly code = "RATE_LIMIT_EXCEEDED"

  constructor() {
    super("Muitas requisições. Aguarde alguns instantes e tente novamente.")
  }
}
