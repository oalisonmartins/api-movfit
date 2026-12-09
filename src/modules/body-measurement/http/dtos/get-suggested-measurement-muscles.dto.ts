import type { BodyMeasurementSite } from "src/modules/body-measurement/domain/enums/body-measurement-site.enum"
import type { EmphasizedMuscle } from "src/modules/workout/workout-preference/domain/enums/emphasized-muscle.enum"

export class GetSuggestedMeasurementMusclesResponseDto {
  suggestedMuscles!: EmphasizedMuscle[]
  availableSites!: BodyMeasurementSite[]
}
