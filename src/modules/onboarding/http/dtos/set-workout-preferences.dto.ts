import { ArrayMaxSize, IsArray, IsEnum, IsInt, IsOptional, Max, Min } from "class-validator"
import type { WorkoutGoal } from "generated/prisma/enums"
import type { WorkoutPreference } from "src/modules/workout/workout-preference/domain/entities/workout-preference.entity"
import {
  EXPERIENCE_LEVELS,
  type ExperienceLevel,
} from "src/modules/workout/workout-preference/domain/enums/experience-level.enum"
import {
  SESSIONS_DURATIONS,
  type SessionsDuration,
} from "src/modules/workout/workout-preference/domain/enums/sessions-duration.enum"
import {
  EMPHASIZED_MUSCLES,
  type EmphasizedMuscle,
} from "../../../workout/workout-preference/domain/enums/emphasized-muscle.enum"
import { WORKOUT_GOALS } from "../../../workout/workout-preference/domain/enums/workout-goal.enum"
import type {
  SetWorkoutPreferencesRequest,
  SetWorkoutPreferencesResponse,
} from "../../application/types/set-workout-preferences.type"

const ONE_DAY_IN_SECONDS = 86400 as const

export class SetWorkoutPreferencesRequestDto implements SetWorkoutPreferencesRequest {
  @IsInt()
  @Min(1)
  @Max(7)
  availableDaysPerWeek: number

  @IsEnum(EXPERIENCE_LEVELS)
  experienceLevel: ExperienceLevel

  @IsEnum(SESSIONS_DURATIONS)
  sessionsDuration: SessionsDuration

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
  workoutPreferences: WorkoutPreference
}
