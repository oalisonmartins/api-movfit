import { IsArray, IsEnum, IsInt, IsOptional, IsString, Min } from "class-validator"
import {
  UpdateDietPreferenceInput,
  UpdateDietPreferenceOutput,
} from "../../application/types/update-diet-preference.types"
import { DIET_TYPES, type DietType } from "../../domain/enums/diet-type.enum"
import { DietPreferenceDto } from "./diet-preference.dto"

export class UpdateDietPreferenceRequestDto implements UpdateDietPreferenceInput {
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

export class UpdateDietPreferenceResponseDto implements UpdateDietPreferenceOutput {
  dietPreference: DietPreferenceDto
}
