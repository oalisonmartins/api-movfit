import { IsString, IsUUID } from "class-validator"
import type { UnitSystem } from "src/shared/enums/unit-system.enum"
import { MealDto } from "../../meal/http/dtos/meal.dto"

export class GetDietMealsRequestParamDto {
  @IsString()
  @IsUUID()
  dietId!: string
}

export class GetDietMealsResponseDto {
  unitSystem!: UnitSystem
  meals!: MealDto[]
}
