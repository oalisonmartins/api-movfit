import type { EmphasizedMuscle } from "src/modules/workout/workout-preference/domain/enums/emphasized-muscle.enum"

export class BodyMeasurementEntry {
  id: string
  muscle: EmphasizedMuscle
  valueInCm: number
  userId: string
  bodyMeasurementLogId: string
  createdAt: Date
  updatedAt: Date
}
