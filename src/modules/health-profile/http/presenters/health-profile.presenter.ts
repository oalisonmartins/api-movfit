import type { UnitSystem } from "src/shared/enums/unit-system.enum"
import { fromMilliliters } from "src/shared/utils/from-milliliters.util"
import type { HealthProfile } from "../../domain/entities/health-profile.entity"
import { ReproductiveStatus } from "../../domain/enums/reproductive-status.enum"

interface HealthProfilePresenterInput {
  healthProfile: HealthProfile
  unitSystem: UnitSystem
}

export interface HealthProfileHttpResponse {
  healthProfile: {
    unitSystem: UnitSystem
    reproductiveStatus: ReproductiveStatus
    pregnancyDueDate: Date | null
    hasDiabetes: boolean
    hasKidneyDisease: boolean
    fluidRestriction: number | null
    consentedAt: Date
  }
}

export class HealthProfilePresenter {
  static toHttp({ healthProfile, unitSystem }: HealthProfilePresenterInput): HealthProfileHttpResponse {
    return {
      healthProfile: {
        unitSystem,
        reproductiveStatus: healthProfile.reproductiveStatus,
        pregnancyDueDate: healthProfile.pregnancyDueDate,
        hasDiabetes: healthProfile.hasDiabetes,
        hasKidneyDisease: healthProfile.hasKidneyDisease,
        fluidRestriction:
          healthProfile.fluidRestrictionInMl === null
            ? null
            : fromMilliliters(healthProfile.fluidRestrictionInMl, unitSystem),
        consentedAt: healthProfile.consentedAt,
      },
    }
  }
}
