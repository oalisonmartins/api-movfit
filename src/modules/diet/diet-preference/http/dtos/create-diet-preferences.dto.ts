import { Type } from "class-transformer"
import { IsArray, IsEnum, IsInt, IsOptional, IsString } from "class-validator"
import { DIET_GOALS, type DietGoal } from "src/modules/diet/domain/enums/diet-goal.enum"
import { GENERATION_TYPES, type GenerationType } from "src/modules/diet/domain/enums/generation-type.enum"
import {
  CreateDietPreferenceInput,
  CreateDietPreferenceOutput,
} from "../../application/types/create-diet-preference.type"
import { DIET_TYPES, type DietType } from "../../domain/enums/diet-type.enum"
import { DietPreferenceDto } from "./diet-preference.dto"

export class CreateDietPreferenceRequestDto implements CreateDietPreferenceInput {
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

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  allergies?: string[]
}

export class CreateDietPreferenceResponseDto implements CreateDietPreferenceOutput {
  dietPreference: DietPreferenceDto
}
