import { Type } from "class-transformer"
import { IsDate, IsEnum, IsInt, IsNumber, IsOptional, IsString, IsTimeZone } from "class-validator"

import { CreateProfileInput, CreateProfileOutput } from "src/modules/profile/application/types/create-profile.type"
import { ACTIVITY_LEVELS, type ActivityLevel } from "src/modules/profile/domain/enums/activity-level.enum"
import { BIOLOGICAL_SEXES, type BiologicalSex } from "src/modules/profile/domain/enums/biological-sex.enum"
import { GOALS, type Goal } from "src/modules/profile/domain/enums/goal.enum"
import { UNIT_SYSTEMS, type UnitSystem } from "src/modules/profile/domain/enums/unit-system.enum"
import { ProfileDto } from "./profile.dto"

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
  currentWeightInKg: number

  @IsInt()
  @Type(() => Number)
  heightInCm: number

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  targetWeightInKg?: number

  @IsString()
  @IsTimeZone()
  timezone: string

  @IsString()
  language: string

  @IsString()
  locale: string

  @IsEnum(UNIT_SYSTEMS)
  unitSystem: UnitSystem
}

export class CreateProfileResponseDto implements CreateProfileOutput {
  profile: ProfileDto
}
