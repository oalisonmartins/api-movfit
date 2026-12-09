import { IsString, IsUUID } from "class-validator"
import type { UnitSystem } from "src/shared/enums/unit-system.enum"
import { MealHttpDto } from "../../meal/http/dtos/meal-http.dto"

export class GetDietMealsRequestParamDto {
  @IsString()
  @IsUUID()
  dietId!: string
}

export class GetDietMealsResponseDto {
  unitSystem!: UnitSystem
  meals!: MealHttpDto[]
}
