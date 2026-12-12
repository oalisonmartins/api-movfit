import { Type } from "class-transformer"
import { ArrayMaxSize, ArrayMinSize, IsArray, IsOptional, IsString, MaxLength, ValidateNested } from "class-validator"
import { DietHttpDto } from "./diet-http.dto"
import { DietMeal } from "./diet-meal.dto"

export class CreateDietRequestDto {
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
