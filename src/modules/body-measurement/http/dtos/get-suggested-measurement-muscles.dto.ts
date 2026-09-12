import type { EmphasizedMuscle } from "src/modules/workout/workout-preference/domain/enums/emphasized-muscle.enum"
import type { GetSuggestedMeasurementMusclesOutput } from "../../application/types/get-suggested-measurement-muscles.type"

export class GetSuggestedMeasurementMusclesResponseDto implements GetSuggestedMeasurementMusclesOutput {
  suggestedMuscles: EmphasizedMuscle[]
  availableMuscles: EmphasizedMuscle[]
}
