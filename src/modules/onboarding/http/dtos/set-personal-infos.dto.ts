import { IsDate, IsEnum, IsInt, IsString, IsTimeZone } from 'class-validator'
import { TransformDate } from 'src/common/decorators/transform-date.decorator'
import { SetPersonalInfosRequest, SetPersonalInfosResponse } from '../../application/types/set-personal-infos.type'
import { BIOLOGICAL_SEXES, type BiologicalSex } from '../../domain/enums/biological-sexes.enum'
import { FITNESS_LEVELS, type FitnessLevel } from '../../domain/enums/fitness-levels.enum'

export class SetPersonalInfosRequestDto implements SetPersonalInfosRequest {
  @IsEnum(BIOLOGICAL_SEXES)
  biologicalSex: BiologicalSex

  @IsDate()
  @TransformDate()
  birthDate: Date

  @IsEnum(FITNESS_LEVELS)
  fitnessLevel: FitnessLevel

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
  personalInfos: {
    id: string
    birthDate: Date
    heightInCm: number
    weightInKg: number
    targetWeightInKg: number
    timezone: string
    fitnessLevel: FitnessLevel
    biologicalSex: BiologicalSex
  }
}
