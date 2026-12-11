import { UnitSystem } from "src/shared/enums/unit-system.enum"
import { HealthProfile } from "../../domain/entities/health-profile.entity"

export interface GetHealthProfileOutput {
  healthProfile: HealthProfile
  unitSystem: UnitSystem
}
