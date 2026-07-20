import { IsArray, IsEnum, IsInt, IsOptional, IsString, Min } from "class-validator"
import { DIET_GOALS, type DietGoal } from "src/modules/diet/domain/enums/diet-goal.enum"
import { GENERATION_TYPES, type GenerationType } from "src/modules/diet/domain/enums/generation-type.enum"
import {
  UpdateDietPreferenceRequest,
  UpdateDietPreferenceResponse,
} from "../../application/types/update-diet-preference.types"
import { DIET_TYPES, type DietType } from "../../domain/enums/diet-type.enum"
import { DietPreferenceDto } from "./diet-preference.dto"

export class UpdateDietPreferenceRequestDto implements UpdateDietPreferenceRequest {
  @IsOptional()
  @IsEnum(DIET_GOALS)
  goal?: DietGoal

  @IsOptional()
  @IsEnum(GENERATION_TYPES)
  generationType?: GenerationType

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  allergies?: string[]

  @IsOptional()
  @IsEnum(DIET_TYPES)
  dietType?: DietType

  @IsOptional()
  @IsInt()
  @Min(1)
  mealsPerDay?: number

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  restrictions?: string[]
}

export class UpdateDietPreferenceResponseDto implements UpdateDietPreferenceResponse {
  dietPreference: DietPreferenceDto
}
