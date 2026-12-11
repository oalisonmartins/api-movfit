import { Type } from "class-transformer"
import { ArrayMaxSize, ArrayMinSize, IsArray, IsString, IsUUID, MaxLength, ValidateNested } from "class-validator"
import { IsOptionalNotNull } from "src/shared/decorators/is-optional-not-null.decorator"
import { UpdateDietInput } from "../../application/types/update-diet.type"
import { DietHttpDto } from "./diet-http.dto"
import { DietMeal } from "./diet-meal.dto"

export class UpdateDietRequestParamDto {
  @IsString()
  @IsUUID()
  dietId!: string
}

export class UpdateDietRequestDto implements Omit<UpdateDietInput, "dietId"> {
  @IsOptionalNotNull()
  @IsString()
  @MaxLength(100)
  name?: string

  @IsOptionalNotNull()
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(12)
  @ValidateNested({ each: true })
  @Type(() => DietMeal)
  meals?: DietMeal[]
}

export class UpdateDietResponseDto {
  diet!: DietHttpDto
}
