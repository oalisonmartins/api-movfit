import { UnitSystem } from "src/shared/enums/unit-system.enum"
import { HealthProfile } from "../../domain/entities/health-profile.entity"
import type { ReproductiveStatus } from "../../domain/enums/reproductive-status.enum"

export interface UpsertHealthProfileInput {
  hasConsented: boolean
  reproductiveStatus: ReproductiveStatus
  pregnancyDueDate?: Date | null
  hasDiabetes: boolean
  hasKidneyDisease: boolean
  fluidRestriction?: number | null
}

export interface UpsertHealthProfileOutput {
  healthProfile: HealthProfile
  unitSystem: UnitSystem
}
