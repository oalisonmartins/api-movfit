import type { EmphasizedMuscle } from "src/modules/workout/workout-preference/domain/enums/emphasized-muscle.enum"

export interface GetSuggestedMeasurementMusclesOutput {
  suggestedMuscles: EmphasizedMuscle[]
  availableMuscles: EmphasizedMuscle[]
}
