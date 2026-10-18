import type { Goal } from "src/modules/profile/domain/enums/goal.enum"
import type { EmphasizedMuscle } from "src/modules/workout/workout-preference/domain/enums/emphasized-muscle.enum"

import type { GetActiveWorkoutPlanOutput } from "../../application/types/get-active-workout-plan.types"
import type { WeekDay } from "../../domain/enums/week-day.enum"

class ActiveWorkoutExerciseDto {
  readonly id: string
  readonly name: string
  readonly order: number
  readonly primaryMuscle: EmphasizedMuscle | null
  readonly isBodyweight: boolean
  readonly targetSets: number
  readonly minReps: number
  readonly maxReps: number
  readonly targetRepsInReserve: number | null
  readonly restTimeInSeconds: number
  readonly weightIncrementInKg: number
  readonly createdAt: Date
  readonly updatedAt: Date
}

class ActiveWorkoutDayDto {
  readonly id: string
  readonly name: string
  readonly isRest: boolean
  readonly estimatedDurationInSeconds: number
  readonly coverImageUrl: string | null
  readonly weekDay: WeekDay
  readonly createdAt: Date
  readonly updatedAt: Date
  readonly exercises: ActiveWorkoutExerciseDto[]
}

class ActiveWorkoutPlanDto {
  readonly id: string
  readonly name: string
  readonly goal: Goal
  readonly createdAt: Date
  readonly updatedAt: Date
  readonly workoutDays: ActiveWorkoutDayDto[]
}

export class GetActiveWorkoutPlanResponseDto implements GetActiveWorkoutPlanOutput {
  readonly workoutPlan: ActiveWorkoutPlanDto | null
}
