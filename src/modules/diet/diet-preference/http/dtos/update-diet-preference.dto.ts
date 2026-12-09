import { ArrayMaxSize, IsArray, IsEnum, IsInt, IsString, Max, MaxLength, Min } from "class-validator"
import { IsOptionalNotNull } from "src/shared/decorators/is-optional-not-null.decorator"
import {
  UpdateDietPreferenceInput,
  UpdateDietPreferenceOutput,
} from "../../application/types/update-diet-preference.types"
import { DIET_TYPES, type DietType } from "../../domain/enums/diet-type.enum"
import { DietPreferenceDto } from "./diet-preference.dto"

export class UpdateDietPreferenceRequestDto implements UpdateDietPreferenceInput {
  @IsOptionalNotNull()
  @IsArray()
  @ArrayMaxSize(30)
  @IsString({ each: true })
  @MaxLength(60, { each: true })
  allergies?: string[]

  @IsOptionalNotNull()
  @IsEnum(DIET_TYPES)
  dietType?: DietType

  @IsOptionalNotNull()
  @IsInt()
  @Min(1)
  @Max(12)
  mealsPerDay?: number

  @IsOptionalNotNull()
  @IsArray()
  @ArrayMaxSize(30)
  @IsString({ each: true })
  @MaxLength(60, { each: true })
  restrictions?: string[]
}

export class UpdateDietPreferenceResponseDto implements UpdateDietPreferenceOutput {
  dietPreference: DietPreferenceDto
}
