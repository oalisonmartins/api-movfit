import { Type } from "class-transformer"
import { IsDate, IsEnum, IsInt, IsOptional, IsString } from "class-validator"

import { UpdateProfileInput, UpdateProfileOutput } from "src/modules/profile/application/types/update-profile.type"
import { ACTIVITY_LEVELS, type ActivityLevel } from "src/modules/profile/domain/enums/activity-level.enum"
import { BIOLOGICAL_SEXES, type BiologicalSex } from "src/modules/profile/domain/enums/biological-sex.enum"
import { UNIT_SYSTEMS, type UnitSystem } from "src/modules/profile/domain/enums/unit-system.enum"
import { ProfileDto } from "./profile.dto"

export class UpdateProfileRequestDto implements UpdateProfileInput {
  @IsOptional()
  @IsInt()
  heightInCm?: number

  @IsOptional()
  @IsInt()
  currentWeightInKg?: number

  @IsOptional()
  @IsInt()
  targetWeightInKg?: number

  @IsOptional()
  @IsEnum(ACTIVITY_LEVELS)
  activityLevel?: ActivityLevel

  @IsOptional()
  @IsEnum(BIOLOGICAL_SEXES)
  biologicalSex?: BiologicalSex

  @IsOptional()
  @IsEnum(UNIT_SYSTEMS)
  unitSystem?: UnitSystem

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  birthDate?: Date

  @IsOptional()
  @IsString()
  timezone?: string

  @IsOptional()
  @IsString()
  language?: string

  @IsOptional()
  @IsString()
  locale?: string
}

export class UpdateProfileResponseDto implements UpdateProfileOutput {
  profile: ProfileDto
}
