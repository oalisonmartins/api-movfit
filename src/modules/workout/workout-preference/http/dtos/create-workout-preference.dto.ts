import { Type } from "class-transformer"
import { ArrayMaxSize, IsArray, IsEnum, IsInt, IsOptional, Max, Min } from "class-validator"
import type { AvailableDaysPerWeek } from "../../application/types/available-days-per-week.type"
import {
  CreateWorkoutPreferenceInput,
  CreateWorkoutPreferenceOutput,
} from "../../application/types/create-workout-preference.type"
import { EMPHASIZED_MUSCLES, type EmphasizedMuscle } from "../../domain/enums/emphasized-muscle.enum"
import { EXPERIENCE_LEVELS, type ExperienceLevel } from "../../domain/enums/experience-level.enum"
import { SESSIONS_DURATIONS, type SessionsDuration } from "../../domain/enums/sessions-duration.enum"
import { WORKOUT_GOALS, type WorkoutGoal } from "../../domain/enums/workout-goal.enum"
import { WorkoutPreferenceDto } from "./workout-preference.dto"

const ONE_DAY_IN_SECONDS = 86400 as const

export class CreateWorkoutPreferenceRequestDto implements CreateWorkoutPreferenceInput {
  @IsInt()
  @Type(() => Number)
  @Min(0)
  @Max(7)
  availableDaysPerWeek: AvailableDaysPerWeek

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

export class CreateWorkoutPreferenceResponseDto implements CreateWorkoutPreferenceOutput {
  workoutPreference: WorkoutPreferenceDto
}
