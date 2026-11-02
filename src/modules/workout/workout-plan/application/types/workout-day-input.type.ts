import type { EmphasizedMuscle } from "src/modules/workout/workout-preference/domain/enums/emphasized-muscle.enum"
import type { WeekDay } from "../../domain/enums/week-day.enum"

export interface WorkoutPlannedSetInput {
  typeId: string
}

export interface WorkoutExerciseInput {
  name: string
  order: number
  primaryMuscle?: EmphasizedMuscle
  isBodyweight?: boolean
  targetSets?: number
  sets?: WorkoutPlannedSetInput[]
  minReps: number
  maxReps: number
  targetRepsInReserve?: number
  restTimeInSeconds: number
  weightIncrementInKg?: number
}

export interface WorkoutDayInput {
  name: string
  isRest: boolean
  estimatedDurationInSeconds: number
  coverImageUrl?: string
  weekDay: WeekDay
  exercises: WorkoutExerciseInput[]
}
