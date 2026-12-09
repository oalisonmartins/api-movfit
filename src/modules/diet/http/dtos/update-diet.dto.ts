import { Type } from "class-transformer"
import { ArrayMinSize, IsArray, IsString, IsUUID, ValidateNested } from "class-validator"
import { IsOptionalNotNull } from "src/shared/decorators/is-optional-not-null.decorator"
import { UpdateDietInput } from "../../application/types/update-diet.type"
import { DietHttpDto } from "./diet-http.dto"
import { DietMeal } from "./diet-meal.dto"

export class UpdateDietRequestParamDto {
  @IsString()
  @IsUUID()
  dietId: string
}

export class UpdateDietRequestDto implements Omit<UpdateDietInput, "dietId"> {
  @IsOptionalNotNull()
  @IsString()
  name?: string

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => DietMeal)
  meals: DietMeal[]
}

export class UpdateDietResponseDto {
  diet: DietHttpDto
}
