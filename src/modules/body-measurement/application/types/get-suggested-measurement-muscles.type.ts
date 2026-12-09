import type { EmphasizedMuscle } from "src/modules/workout/workout-preference/domain/enums/emphasized-muscle.enum"

export interface GetSuggestedMeasurementMusclesOutput {
  emphasizedMuscles: EmphasizedMuscle[]
}
