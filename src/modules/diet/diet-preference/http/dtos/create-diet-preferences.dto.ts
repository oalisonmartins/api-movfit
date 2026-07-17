import { Type } from "class-transformer"
import { IsArray, IsEnum, IsInt, IsOptional, IsString } from "class-validator"
import { DIET_GOALS, type DietGoal } from "src/modules/diet/domain/enums/diet-goal.enum"
import { GENERATION_TYPES, type GenerationType } from "src/modules/diet/domain/enums/generation-type.enum"
import {
  CreateDietPreferencesRequest,
  CreateDietPreferencesResponse,
} from "../../application/types/create-diet-preferences.type"
import { DietPreference } from "../../domain/entities/diet-preference.entity"
import { DIET_TYPES, type DietType } from "../../domain/enums/diet-type.enum"

export class CreateDietPreferencesRequestDto implements CreateDietPreferencesRequest {
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  allergies?: string[]

  @IsEnum(DIET_TYPES)
  dietType: DietType

  @IsEnum(GENERATION_TYPES)
  generationType: GenerationType

  @IsEnum(DIET_GOALS)
  goal: DietGoal

  @IsInt()
  @Type(() => Number)
  mealsPerDay: number

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  restrictions?: string[]
}

export class CreateDietPreferencesResponseDto implements CreateDietPreferencesResponse {
  dietPreferences: DietPreference
}
