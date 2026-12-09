import type { EmphasizedMuscle } from "../../workout-preference/domain/enums/emphasized-muscle.enum"
import { WorkoutPlannedSet } from "./workout-planned-set.entity"

export class WorkoutExercise {
  id!: string
  name!: string
  order!: number
  primaryMuscle!: EmphasizedMuscle | null
  isBodyweight!: boolean
  targetSets!: number
  minReps!: number
  maxReps!: number
  targetRepsInReserve!: number | null
  restTimeInSeconds!: number
  weightIncrementInKg!: number
  createdAt!: Date
  updatedAt!: Date
  plannedSets!: WorkoutPlannedSet[]
}
