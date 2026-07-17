import { IsDate, IsEnum, IsInt, IsString, IsTimeZone } from "class-validator"
import { TransformDate } from "src/common/decorators/transform-date.decorator"
import { Profile } from "src/modules/profile/domain/entities/profile.entity"
import { ACTIVITY_LEVELS, type ActivityLevel } from "src/modules/profile/domain/enums/activity-level.enum"
import { UNIT_SYSTEMS, type UnitSystem } from "src/modules/profile/domain/enums/unit-system.enum"
import { BIOLOGICAL_SEXES, type BiologicalSex } from "../../../profile/domain/enums/biological-sex.enum"
import { SetPersonalInfosRequest, SetPersonalInfosResponse } from "../../application/types/set-personal-infos.type"

export class SetPersonalInfosRequestDto implements SetPersonalInfosRequest {
  @IsEnum(BIOLOGICAL_SEXES)
  biologicalSex: BiologicalSex

  @IsDate()
  @TransformDate()
  birthDate: Date

  @IsEnum(ACTIVITY_LEVELS)
  activityLevel: ActivityLevel

  currentWeightInKg: number

  @IsEnum(UNIT_SYSTEMS)
  unitSystem: UnitSystem

  @IsInt()
  heightInCm: number

  @IsInt()
  weightInKg: number

  @IsInt()
  targetWeightInKg: number

  @IsTimeZone()
  @IsString()
  timezone: string
}

export class SetPersonalInfosResponseDto implements SetPersonalInfosResponse {
  personalInfos: Profile
}
