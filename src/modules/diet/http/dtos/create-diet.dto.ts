import { Type } from "class-transformer"
import {
  ArrayMinSize,
  IsArray,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  Min,
  MinLength,
  ValidateNested,
} from "class-validator"
import { GOALS, type Goal } from "src/modules/profile/domain/enums/goal.enum"
import { CreateDietInput, CreateDietOutput } from "../../application/types/create-diet.type"
import { DietDto } from "./diet.dto"

const ONE_DAY_IN_SECONDS = 86_399 as const

class MealFood {
  @IsString()
  @IsNotEmpty()
  @IsUUID()
  foodId: string

  @IsInt()
  @Type(() => Number)
  @Min(1)
  amountInGrams: number
}

class DietMeal {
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

export class CreateDietRequestDto implements CreateDietInput {
  @IsOptional()
  @IsString()
  name?: string

  @IsEnum(GOALS)
  goal: Goal

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => DietMeal)
  meals: DietMeal[]
}

export class CreateDietResponseDto implements CreateDietOutput {
  diet: DietDto
}
