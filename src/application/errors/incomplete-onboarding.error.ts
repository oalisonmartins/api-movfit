import { AuthorizationError } from "src/http/errors/authorization.error"

export class IncompleteOnboardingError extends AuthorizationError {
  readonly code = "INCOMPLETE_ONBOARDING"

  constructor() {
    super("Onboarding incompleto.")
  }
}
