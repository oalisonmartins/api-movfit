import type { UnitSystem } from "src/shared/enums/unit-system.enum"
import { fromMilliliters } from "src/shared/utils/from-milliliters.util"
import type { HealthProfile } from "../../domain/entities/health-profile.entity"

interface HealthProfileHttpInput {
  healthProfile: HealthProfile
  unitSystem: UnitSystem
}

export type HealthProfileHttpOutput = ReturnType<typeof HealthProfilePresenter.toHttp>

export class HealthProfilePresenter {
  static toHttp({ healthProfile, unitSystem }: HealthProfileHttpInput) {
    return {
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
    }
  }
}
