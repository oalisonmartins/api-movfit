import { ApiPropertyOptional } from "@nestjs/swagger"
import { ArrayMaxSize, IsArray, IsEnum, IsOptional } from "class-validator"
import { WEEK_DAYS, type WeekDay } from "src/modules/workout/workout-plan/domain/enums/week-day.enum"
import { EMPHASIZED_MUSCLES, type EmphasizedMuscle } from "../../domain/enums/emphasized-muscle.enum"
import { EXPERIENCE_LEVELS, type ExperienceLevel } from "../../domain/enums/experience-level.enum"
import { SESSIONS_DURATIONS, type SessionsDuration } from "../../domain/enums/sessions-duration.enum"
import { WorkoutPreferenceDto } from "./workout-preference.dto"

export class UpdateWorkoutPreferenceRequestDto {
  @ApiPropertyOptional({ enum: EXPERIENCE_LEVELS })
  @IsOptional()
  @IsEnum(EXPERIENCE_LEVELS)
  experienceLevel?: ExperienceLevel

  @ApiPropertyOptional({ enum: SESSIONS_DURATIONS })
  @IsOptional()
  @IsEnum(SESSIONS_DURATIONS)
  sessionsDuration?: SessionsDuration

  @ApiPropertyOptional({ enum: WEEK_DAYS, isArray: true, minItems: 1, maxItems: 7, uniqueItems: true })
  @IsOptional()
  @IsArray()
  @IsEnum(WEEK_DAYS, { each: true })
  availableWeekDays?: WeekDay[]

  @ApiPropertyOptional({ enum: EMPHASIZED_MUSCLES, isArray: true, maxItems: 2 })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(2)
  @IsEnum(EMPHASIZED_MUSCLES, { each: true })
  emphasizedMuscles?: EmphasizedMuscle[]
}

export class UpdateWorkoutPreferenceResponseDto {
  workoutPreference: WorkoutPreferenceDto
}
