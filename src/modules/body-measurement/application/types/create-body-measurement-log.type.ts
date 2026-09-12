import type { EmphasizedMuscle } from "src/modules/workout/workout-preference/domain/enums/emphasized-muscle.enum"
import { BodyMeasurementLogHttpOutput } from "../../http/presenters/body-measurement-log.presenter"

export interface BodyMeasurementInput {
  muscle: EmphasizedMuscle
  valueInCm: number
}

export interface CreateBodyMeasurementLogInput {
  date?: Date
  measurements?: BodyMeasurementInput[]
}

export interface CreateBodyMeasurementLogOutput {
  bodyMeasurementLog: BodyMeasurementLogHttpOutput
}
