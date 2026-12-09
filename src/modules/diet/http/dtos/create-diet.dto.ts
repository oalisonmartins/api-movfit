import { Type } from "class-transformer"
import { ArrayMaxSize, ArrayMinSize, IsArray, IsOptional, IsString, MaxLength, ValidateNested } from "class-validator"
import { CreateDietInput } from "../../application/types/create-diet.type"
import { DietHttpDto } from "./diet-http.dto"
import { DietMeal } from "./diet-meal.dto"

export class CreateDietRequestDto implements CreateDietInput {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  name?: string

  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(12)
  @ValidateNested({ each: true })
  @Type(() => DietMeal)
  meals!: DietMeal[]
}

export class CreateDietResponseDto {
  diet!: DietHttpDto
}
