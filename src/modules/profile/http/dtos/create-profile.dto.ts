import { ApiPropertyOptional } from "@nestjs/swagger"
import { Type } from "class-transformer"
import {
  IsDate,
  IsEnum,
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  IsTimeZone,
  Matches,
  Max,
  Min,
} from "class-validator"

import { CreateProfileInput, CreateProfileOutput } from "src/modules/profile/application/types/create-profile.type"
import { ACTIVITY_LEVELS, type ActivityLevel } from "src/modules/profile/domain/enums/activity-level.enum"
import { BIOLOGICAL_SEXES, type BiologicalSex } from "src/modules/profile/domain/enums/biological-sex.enum"
import { GOALS, type Goal } from "src/modules/profile/domain/enums/goal.enum"
import { SWEAT_LEVELS, type SweatLevel } from "src/modules/profile/domain/enums/sweat-level.enum"
import { WEIGHT_CHANGE_PACES, type WeightChangePace } from "src/modules/profile/domain/enums/weight-change-pace.enum"
import { UNIT_SYSTEMS, type UnitSystem } from "src/shared/enums/unit-system.enum"
import { ProfileDto } from "./profile.dto"

const SUPPORTED_LANGUAGES = ["pt", "en", "es"]
const LOCALE_PATTERN = /^[a-z]{2}-[A-Z]{2}$/

export class CreateProfileRequestDto implements CreateProfileInput {
  @IsEnum(GOALS)
  goal: Goal

  @IsEnum(ACTIVITY_LEVELS)
  activityLevel: ActivityLevel

  @IsEnum(BIOLOGICAL_SEXES)
  biologicalSex: BiologicalSex

  @IsDate()
  @Type(() => Date)
  birthDate: Date

  @IsNumber()
  @Type(() => Number)
  currentWeight: number

  @IsInt()
  @Type(() => Number)
  height: number

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  targetWeight?: number

  @IsString()
  @IsTimeZone()
  timezone: string

  @IsIn(SUPPORTED_LANGUAGES)
  language: string

  @Matches(LOCALE_PATTERN)
  locale: string

  @IsEnum(UNIT_SYSTEMS)
  unitSystem: UnitSystem

  @ApiPropertyOptional({ minimum: 3, maximum: 60, nullable: true, description: "% de gordura corporal, se souber" })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 1 })
  @Min(3)
  @Max(60)
  @Type(() => Number)
  bodyFatPercentage?: number | null

  @ApiPropertyOptional({ enum: SWEAT_LEVELS, nullable: true })
  @IsOptional()
  @IsEnum(SWEAT_LEVELS)
  sweatLevel?: SweatLevel | null

  @ApiPropertyOptional({ enum: WEIGHT_CHANGE_PACES, nullable: true })
  @IsOptional()
  @IsEnum(WEIGHT_CHANGE_PACES)
  weightChangePace?: WeightChangePace | null

  @ApiPropertyOptional({ type: String, format: "date", nullable: true, description: "Dia para chegar à meta de peso" })
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  targetDate?: Date | null
}

export class CreateProfileResponseDto implements CreateProfileOutput {
  profile: ProfileDto
}
