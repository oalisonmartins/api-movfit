import type { EmphasizedMuscle } from "src/modules/workout/workout-preference/domain/enums/emphasized-muscle.enum"

export interface FindManyBodyMeasurementLogsByUserIdInput {
  userId: string
  muscles?: EmphasizedMuscle[]
  range?: {
    from?: Date
    to?: Date
  }
}
