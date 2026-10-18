import type { BodyMeasurementSite } from "src/modules/body-measurement/domain/enums/body-measurement-site.enum"
import type { EmphasizedMuscle } from "src/modules/workout/workout-preference/domain/enums/emphasized-muscle.enum"
import type { GetSuggestedMeasurementMusclesOutput } from "../../application/types/get-suggested-measurement-muscles.type"

export class GetSuggestedMeasurementMusclesResponseDto implements GetSuggestedMeasurementMusclesOutput {
  suggestedMuscles: EmphasizedMuscle[]
  availableSites: BodyMeasurementSite[]
}
