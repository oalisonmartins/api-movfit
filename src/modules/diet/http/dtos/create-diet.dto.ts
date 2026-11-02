import { Type } from "class-transformer"
import { ArrayMinSize, IsArray, IsOptional, IsString, ValidateNested } from "class-validator"
import { CreateDietInput } from "../../application/types/create-diet.type"
import { DietHttpDto } from "./diet-http.dto"
import { DietMeal } from "./diet-meal.dto"

export class CreateDietRequestDto implements CreateDietInput {
  @IsOptional()
  @IsString()
  name?: string

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => DietMeal)
  meals: DietMeal[]
}

export class CreateDietResponseDto {
  diet: DietHttpDto
}
