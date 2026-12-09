import { BadRequestError } from "src/shared/errors/bad-request.error"

export class HealthDataConsentRequiredError extends BadRequestError {
  readonly code = "HEALTH_DATA_CONSENT_REQUIRED"

  constructor() {
    super("É preciso consentir com o uso dos dados de saúde para salvá-los.")
  }
}
