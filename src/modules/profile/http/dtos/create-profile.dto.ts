import { Type } from "class-transformer"
import { IsDate, IsEnum, IsInt, IsNumber, IsOptional, IsString, IsTimeZone } from "class-validator"
import { CreateProfileRequest, CreateProfileResponse } from "../../application/types/create-profile.type"
import { Profile } from "../../domain/entities/profile.entity"
import { ACTIVITY_LEVELS, type ActivityLevel } from "../../domain/enums/activity-level.enum"
import { BIOLOGICAL_SEXES, type BiologicalSex } from "../../domain/enums/biological-sex.enum"
import { UNIT_SYSTEMS, type UnitSystem } from "../../domain/enums/unit-system.enum"

export class CreateProfileRequestDto implements CreateProfileRequest {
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

  @IsEnum(UNIT_SYSTEMS)
  unitSystem: UnitSystem
}

export class CreateProfileResponseDto implements CreateProfileResponse {
  profile: Profile
}
