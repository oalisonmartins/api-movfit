import type { Goal } from "src/modules/profile/domain/enums/goal.enum"
import type { EmphasizedMuscle } from "src/modules/workout/workout-preference/domain/enums/emphasized-muscle.enum"

import type { WeekDay } from "../enums/week-day.enum"

export class WorkoutPlan {
  id: string
  userId: string
  name: string
  goal: Goal
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}

export class WorkoutPlanExercise {
  id: string
  name: string
  order: number
  primaryMuscle: EmphasizedMuscle | null
  isBodyweight: boolean
  targetSets: number
  minReps: number
  maxReps: number
  targetRepsInReserve: number | null
  restTimeInSeconds: number
  weightIncrementInKg: number
  createdAt: Date
  updatedAt: Date
}

export class WorkoutPlanDay {
  id: string
  name: string
  isRest: boolean
  estimatedDurationInSeconds: number
  coverImageUrl: string | null
  weekDay: WeekDay
  createdAt: Date
  updatedAt: Date
  exercises: WorkoutPlanExercise[]
}

export class WorkoutPlanWithDays extends WorkoutPlan {
  workoutDays: WorkoutPlanDay[]
}
