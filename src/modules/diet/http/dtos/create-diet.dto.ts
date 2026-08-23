import { Type } from "class-transformer"
import {
  ArrayMinSize,
  IsArray,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsString,
  IsUUID,
  Max,
  Min,
  MinLength,
  ValidateNested,
} from "class-validator"
import { DietGoal } from "generated/prisma/enums"
import { CreateDietInput } from "../../application/types/create-diet.types"

class FoodDto {
  @IsUUID()
  foodId: string

  @IsInt()
  @Min(1)
  amountInGrams: number
}

class MealDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  name: string

  @IsInt()
  @Min(0)
  @Max(86399)
  scheduledTimeInSeconds: number

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => FoodDto)
  foods: FoodDto[]
}

export class CreateDietRequestDto implements CreateDietInput {
  @IsEnum(DietGoal)
  goal: DietGoal

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => MealDto)
  meals: MealDto[]
}

export class CreateDietResponseDto {
  id: string
  isActive: boolean
  goal: DietGoal
  totalCalories: number
  totalProteinsInGrams: number
  totalCarbohydratesInGrams: number
  totalFatsInGrams: number
  totalFibersInGrams: number
  totalAddedSugarsInGrams: number
  totalSugarsInGrams: number
}
