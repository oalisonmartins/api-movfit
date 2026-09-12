import type { EmphasizedMuscle } from "src/modules/workout/workout-preference/domain/enums/emphasized-muscle.enum"
import type { EvolutionSummary } from "src/shared/utils/evolution-calculator.util"
import { BodyMeasurementEvolutionHttpOutput } from "../../http/presenters/body-measurement-evolution.presenter"

export interface GetBodyMeasurementEvolutionInput {
  muscles?: EmphasizedMuscle[]
  from?: Date
  to?: Date
}

export interface MuscleMeasurementRecord {
  id: string
  date: Date
  valueInCm: number
}

export interface MuscleEvolution {
  muscle: EmphasizedMuscle
  summary: EvolutionSummary
  history: MuscleMeasurementRecord[]
}

export interface GetBodyMeasurementEvolutionOutput {
  bodyMeasurementEvolution: BodyMeasurementEvolutionHttpOutput
}
