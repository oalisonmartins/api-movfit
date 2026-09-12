import type { EmphasizedMuscle } from "src/modules/workout/workout-preference/domain/enums/emphasized-muscle.enum"

export interface CreateBodyMeasurementInput {
  muscle: EmphasizedMuscle
  valueInCm: number
}

export interface CreateBodyMeasurementLogInput {
  userId: string
  date: Date
  measurements: CreateBodyMeasurementInput[]
}
