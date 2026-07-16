import { ArrayMaxSize, IsArray, IsEnum, IsInt, IsOptional, Max, Min } from 'class-validator'
import { WorkoutGoal } from 'generated/prisma/enums'

import { WORKOUT_GOALS } from '../../../workout/workout-preference/domain/enums/workout-goal.enum'
import {
  SetWorkoutPreferencesRequest,
  SetWorkoutPreferencesResponse,
} from '../../application/types/set-workout-preferences.type'
import { EMPHASIZED_MUSCLES, EmphasizedMuscle } from '../../domain/enums/emphasized-muscles.enum'

const ONE_DAY_IN_SECONDS = 86400 as const

export class SetWorkoutPreferencesRequestDto implements SetWorkoutPreferencesRequest {
  @IsInt()
  @Min(1)
  @Max(7)
  availableDaysPerWeek: number

  @IsEnum(WORKOUT_GOALS)
  goal: WorkoutGoal

  @IsInt()
  @Min(1)
  @Max(ONE_DAY_IN_SECONDS)
  availableTimePerDayInSeconds: number

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(2)
  @IsEnum(EMPHASIZED_MUSCLES, { each: true })
  emphasizedMuscles?: EmphasizedMuscle[]
}

export class SetWorkoutPreferencesResponseDto implements SetWorkoutPreferencesResponse {
  workoutPreferences: {
    id: string
    workoutGoal: WorkoutGoal
    availableDaysPerWeek: number
    availableTimePerDayInSeconds: number
    emphasizedMuscles?: EmphasizedMuscle[]
  }
}
