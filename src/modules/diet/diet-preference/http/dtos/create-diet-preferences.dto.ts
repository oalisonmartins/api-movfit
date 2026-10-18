import { Type } from "class-transformer"
import { IsArray, IsEnum, IsInt, IsOptional, IsString } from "class-validator"
import {
  CreateDietPreferenceInput,
  CreateDietPreferenceOutput,
} from "../../application/types/create-diet-preference.type"
import { DIET_TYPES, type DietType } from "../../domain/enums/diet-type.enum"
import { DietPreferenceDto } from "./diet-preference.dto"

export class CreateDietPreferenceRequestDto implements CreateDietPreferenceInput {
  @IsEnum(DIET_TYPES)
  dietType: DietType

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
