import { BODY_MEASUREMENT_SITES } from "src/modules/body-measurement/domain/enums/body-measurement-site.enum"
import type { EmphasizedMuscle } from "src/modules/workout/workout-preference/domain/enums/emphasized-muscle.enum"

interface SuggestedMeasurementMusclesHttpInput {
  emphasizedMuscles: EmphasizedMuscle[]
}

export type SuggestedMeasurementMusclesHttpOutput = ReturnType<typeof SuggestedMeasurementMusclesPresenter.toHttp>

export class SuggestedMeasurementMusclesPresenter {
  static toHttp(input: SuggestedMeasurementMusclesHttpInput) {
    return {
      suggestedMuscles: input.emphasizedMuscles,
      availableSites: [...BODY_MEASUREMENT_SITES],
    }
  }
}
