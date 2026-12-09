import { IsArray, IsEnum, IsInt, IsString, Min } from "class-validator"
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
  @IsString({ each: true })
  allergies?: string[]

  @IsOptionalNotNull()
  @IsEnum(DIET_TYPES)
  dietType?: DietType

  @IsOptionalNotNull()
  @IsInt()
  @Min(1)
  mealsPerDay?: number

  @IsOptionalNotNull()
  @IsArray()
  @IsString({ each: true })
  restrictions?: string[]
}

export class UpdateDietPreferenceResponseDto implements UpdateDietPreferenceOutput {
  dietPreference: DietPreferenceDto
}
