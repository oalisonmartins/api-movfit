import { IsString, IsUUID } from "class-validator"
import { MealHttpDto } from "../../meal/http/dtos/meal-http.dto"

export class GetDietMealsRequestParamDto {
  @IsString()
  @IsUUID()
  dietId: string
}

export class GetDietMealsResponseDto {
  meals: MealHttpDto[]
}
