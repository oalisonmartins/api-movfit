import { Type } from "class-transformer"
import { ArrayMinSize, IsArray, IsOptional, IsString, ValidateNested } from "class-validator"
import { DietMeal } from "../../domain/entities/diet.entity"
import { DietHttpDto } from "./diet-http.dto"

export class CreateDietRequestDto {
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
