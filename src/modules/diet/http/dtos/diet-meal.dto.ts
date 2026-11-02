import { Type } from "class-transformer"
import {
  ArrayMinSize,
  IsArray,
  IsInt,
  IsNotEmpty,
  IsString,
  Max,
  Min,
  MinLength,
  ValidateNested,
} from "class-validator"
import { MealFood } from "./meal-food.dto"

const ONE_DAY_IN_SECONDS = 86_399 as const

export class DietMeal {
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  name: string

  @IsInt()
  @Type(() => Number)
  @Min(0)
  @Max(ONE_DAY_IN_SECONDS)
  scheduledTimeInSeconds: number

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => MealFood)
  foods: MealFood[]
}
