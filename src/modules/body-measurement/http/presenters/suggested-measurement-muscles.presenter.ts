import type { EmphasizedMuscle } from "src/modules/workout/workout-preference/domain/enums/emphasized-muscle.enum"
import { EMPHASIZED_MUSCLES } from "src/modules/workout/workout-preference/domain/enums/emphasized-muscle.enum"

interface SuggestedMeasurementMusclesHttpInput {
  emphasizedMuscles: EmphasizedMuscle[]
}

export type SuggestedMeasurementMusclesHttpOutput = ReturnType<typeof SuggestedMeasurementMusclesPresenter.toHttp>

export class SuggestedMeasurementMusclesPresenter {
  static toHttp(input: SuggestedMeasurementMusclesHttpInput) {
    return {
      suggestedMuscles: input.emphasizedMuscles,
      availableMuscles: [...EMPHASIZED_MUSCLES],
    }
  }
}
