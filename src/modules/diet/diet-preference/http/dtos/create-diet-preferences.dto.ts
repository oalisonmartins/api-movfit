import { Type } from "class-transformer"
import { ArrayMaxSize, IsArray, IsEnum, IsInt, IsOptional, IsString, Max, MaxLength, Min } from "class-validator"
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
  @Min(1)
  @Max(12)
  mealsPerDay: number

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(30)
  @IsString({ each: true })
  @MaxLength(60, { each: true })
  restrictions?: string[]

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(30)
  @IsString({ each: true })
  @MaxLength(60, { each: true })
  allergies?: string[]
}

export class CreateDietPreferenceResponseDto implements CreateDietPreferenceOutput {
  dietPreference: DietPreferenceDto
}
