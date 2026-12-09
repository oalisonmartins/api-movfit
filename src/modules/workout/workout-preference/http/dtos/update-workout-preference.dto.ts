import { ApiPropertyOptional } from "@nestjs/swagger"
import { Type } from "class-transformer"
import { ArrayMaxSize, IsArray, IsEnum, IsInt, IsOptional, Max, Min } from "class-validator"
import { WEEK_DAYS, type WeekDay } from "src/modules/workout/workout-plan/domain/enums/week-day.enum"
import { IsOptionalNotNull } from "src/shared/decorators/is-optional-not-null.decorator"
import { EMPHASIZED_MUSCLES, type EmphasizedMuscle } from "../../domain/enums/emphasized-muscle.enum"
import { EXPERIENCE_LEVELS, type ExperienceLevel } from "../../domain/enums/experience-level.enum"
import { SESSIONS_DURATIONS, type SessionsDuration } from "../../domain/enums/sessions-duration.enum"
import { TRAINING_STYLES, type TrainingStyle } from "../../domain/enums/training-style.enum"
import { WorkoutPreferenceDto } from "./workout-preference.dto"

export class UpdateWorkoutPreferenceRequestDto {
  @ApiPropertyOptional({ enum: EXPERIENCE_LEVELS })
  @IsOptionalNotNull()
  @IsEnum(EXPERIENCE_LEVELS)
  experienceLevel?: ExperienceLevel

  @ApiPropertyOptional({ enum: SESSIONS_DURATIONS })
  @IsOptionalNotNull()
  @IsEnum(SESSIONS_DURATIONS)
  sessionsDuration?: SessionsDuration

  @ApiPropertyOptional({ enum: WEEK_DAYS, isArray: true, minItems: 1, maxItems: 7, uniqueItems: true })
  @IsOptionalNotNull()
  @IsArray()
  @IsEnum(WEEK_DAYS, { each: true })
  availableWeekDays?: WeekDay[]

  @ApiPropertyOptional({ enum: EMPHASIZED_MUSCLES, isArray: true, maxItems: 2 })
  @IsOptionalNotNull()
  @IsArray()
  @ArrayMaxSize(2)
  @IsEnum(EMPHASIZED_MUSCLES, { each: true })
  emphasizedMuscles?: EmphasizedMuscle[]

  @ApiPropertyOptional({ enum: TRAINING_STYLES, nullable: true })
  @IsOptional()
  @IsEnum(TRAINING_STYLES)
  trainingStyle?: TrainingStyle | null

  @ApiPropertyOptional({ minimum: 0, maximum: 1500, nullable: true, description: "Minutos de cardio extra por semana" })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(1500)
  @Type(() => Number)
  weeklyCardioMinutes?: number | null
}

export class UpdateWorkoutPreferenceResponseDto {
  workoutPreference!: WorkoutPreferenceDto
}
