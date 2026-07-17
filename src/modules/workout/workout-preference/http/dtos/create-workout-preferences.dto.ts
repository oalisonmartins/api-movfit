import { Type } from "class-transformer"
import { ArrayMaxSize, IsArray, IsEnum, IsInt, IsOptional, Max } from "class-validator"
import {
  CreateWorkoutPreferencesRequest,
  CreateWorkoutPreferencesResponse,
} from "../../application/types/create-workout-preferences.type"
import { WorkoutPreference } from "../../domain/entities/workout-preference.entity"
import { EMPHASIZED_MUSCLES, type EmphasizedMuscle } from "../../domain/enums/emphasized-muscle.enum"
import { EXPERIENCE_LEVELS, type ExperienceLevel } from "../../domain/enums/experience-level.enum"
import { SESSIONS_DURATIONS, type SessionsDuration } from "../../domain/enums/sessions-duration.enum"
import { WORKOUT_GOALS, type WorkoutGoal } from "../../domain/enums/workout-goal.enum"

const ONE_DAY_IN_SECONDS = 86400 as const

export class CreateWorkoutPreferencesRequestDto implements CreateWorkoutPreferencesRequest {
  @IsInt()
  @Type(() => Number)
  @Max(7)
  availableDaysPerWeek: number

  @IsInt()
  @Type(() => Number)
  @Max(ONE_DAY_IN_SECONDS)
  availableTimePerDayInSeconds: number

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(2)
  @IsEnum(EMPHASIZED_MUSCLES, { each: true })
  emphasizedMuscles?: EmphasizedMuscle[]

  @IsEnum(EXPERIENCE_LEVELS)
  experienceLevel: ExperienceLevel

  @IsEnum(WORKOUT_GOALS)
  goal: WorkoutGoal

  @IsEnum(SESSIONS_DURATIONS)
  sessionsDuration: SessionsDuration
}

export class CreateWorkoutPreferencesResponseDto implements CreateWorkoutPreferencesResponse {
  workoutPreferences: WorkoutPreference
}
