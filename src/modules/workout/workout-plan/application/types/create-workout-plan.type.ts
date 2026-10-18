import type { Goal } from "src/modules/profile/domain/enums/goal.enum"
import type { EmphasizedMuscle } from "src/modules/workout/workout-preference/domain/enums/emphasized-muscle.enum"

import type { WeekDay } from "../../domain/enums/week-day.enum"

export interface CreateWorkoutPlanInput {
  name: string
  goal: Goal
  workoutDays: {
    name: string
    isRest: boolean
    estimatedDurationInSeconds: number
    coverImageUrl?: string
    weekDay: WeekDay
    exercises: {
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
    }[]
  }[]
}

export interface CreateWorkoutPlanOutput {
  workoutPlan: {
    id: string
    name: string
    goal: Goal
    createdAt: Date
    updatedAt: Date
    workoutDays: {
      id: string
      name: string
      isRest: boolean
      estimatedDurationInSeconds: number
      coverImageUrl: string | null
      weekDay: WeekDay
      createdAt: Date
      updatedAt: Date
      exercises: {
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
      }[]
    }[]
  }
}
