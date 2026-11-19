import type { Goal } from "src/modules/profile/domain/enums/goal.enum"
import type { EmphasizedMuscle } from "src/modules/workout/workout-preference/domain/enums/emphasized-muscle.enum"
import type { WeekDay } from "../../enums/week-day.enum"
import type { WorkoutPlanMode } from "../../enums/workout-plan-mode.enum"

export interface CreateWorkoutPlannedSetInput {
  order: number
  typeId: string
}

export interface CreateWorkoutExerciseInput {
  name: string
  order: number
  primaryMuscle?: EmphasizedMuscle
  isBodyweight?: boolean
  targetSets: number
  minReps: number
  maxReps: number
  targetRepsInReserve?: number
  restTimeInSeconds: number
  weightIncrementInKg?: number
  plannedSets: CreateWorkoutPlannedSetInput[]
}

export interface CreateWorkoutDayInput {
  name: string
  isRest: boolean
  estimatedDurationInSeconds: number
  coverImageUrl?: string
  weekDay: WeekDay
  exercises: CreateWorkoutExerciseInput[]
}

export interface CreateWorkoutPlanRepositoryInput {
  userId: string
  name: string
  goal: Goal
  mode: WorkoutPlanMode
  workoutDays: CreateWorkoutDayInput[]
}
