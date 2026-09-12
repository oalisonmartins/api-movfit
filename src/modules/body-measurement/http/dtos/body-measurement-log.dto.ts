import type { EmphasizedMuscle } from "src/modules/workout/workout-preference/domain/enums/emphasized-muscle.enum"
import { BodyMeasurementEntryHttpOutput } from "../presenters/body-measurement-entry.presenter"
import { BodyMeasurementLogHttpOutput } from "../presenters/body-measurement-log.presenter"

export class BodyMeasurementDto implements BodyMeasurementEntryHttpOutput {
  id: string
  muscle: EmphasizedMuscle
  valueInCm: number
}

export class BodyMeasurementLogDto implements BodyMeasurementLogHttpOutput {
  id: string
  userId: string
  date: Date
  totalMeasurements: number
  measurements: BodyMeasurementDto[]
}
