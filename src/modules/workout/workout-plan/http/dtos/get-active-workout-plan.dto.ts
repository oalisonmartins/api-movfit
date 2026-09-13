import type { WorkoutGoal } from "src/modules/workout/workout-preference/domain/enums/workout-goal.enum"

import type { GetActiveWorkoutPlanOutput } from "../../application/types/get-active-workout-plan.types"
import type { WeekDay } from "../../domain/enums/week-day.enum"

class ActiveWorkoutExerciseDto {
  readonly id: string
  readonly name: string
  readonly order: number
  readonly reps: number
  readonly sets: number
  readonly restTimeInSeconds: number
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
  readonly goal: WorkoutGoal
  readonly createdAt: Date
  readonly updatedAt: Date
  readonly workoutDays: ActiveWorkoutDayDto[]
}

export class GetActiveWorkoutPlanResponseDto implements GetActiveWorkoutPlanOutput {
  readonly workoutPlan: ActiveWorkoutPlanDto | null
}
