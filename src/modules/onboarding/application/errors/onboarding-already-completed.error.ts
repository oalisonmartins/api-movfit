import { ConflictError } from "src/shared/errors/conflict.error"

export class OnboardingAlreadyCompletedError extends ConflictError {
  readonly code = "ONBOARDING_ALREADY_COMPLETED"

  constructor() {
    super("O onboarding já foi concluído.")
  }
}
