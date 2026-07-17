import { IsArray, IsEnum, IsInt, IsOptional, IsString, Min } from "class-validator"
import type { DietPreference } from "src/modules/diet/diet-preference/domain/entities/diet-preference.entity"
import { DIET_TYPES, type DietType } from "src/modules/diet/diet-preference/domain/enums/diet-type.enum"
import { DIET_GOALS, type DietGoal } from "../../../diet/domain/enums/diet-goal.enum"
import { GENERATION_TYPES, type GenerationType } from "../../../diet/domain/enums/generation-type.enum"
import type {
  SetDietPreferencesRequest,
  SetDietPreferencesResponse,
} from "../../application/types/set-diet-preferences.type"

export class SetDietPreferencesRequestDto implements SetDietPreferencesRequest {
  @IsEnum(DIET_GOALS)
  goal: DietGoal

  @IsEnum(GENERATION_TYPES)
  generationType: GenerationType

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  allergies?: string[]

  @IsEnum(DIET_TYPES)
  dietType: DietType

  @IsInt()
  @Min(1)
  mealsPerDay: number

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  restrictions?: string[]
}

export class SetDietPreferencesResponseDto implements SetDietPreferencesResponse {
  dietPreferences: DietPreference
}
