import { GetActiveDietOutput } from "../../application/types/get-active-diet.type"
import { ActiveDietHttpOutput } from "../presenters/active-diet.presenter"
import { DietDto } from "./diet.dto"

class DietMealFoodDto {
  foodId: string
  name: string
  amountInGrams: number
  calories: number
  proteinsInGrams: number
  carbohydratesInGrams: number
  fatsInGrams: number
}

class DietMealDto {
  id: string
  name: string
  scheduledTimeInSeconds: number
  foods: DietMealFoodDto[]
}

export class ActiveDietDto extends DietDto implements ActiveDietHttpOutput {
  meals: DietMealDto[]
}

export class GetActiveDietResponseDto implements GetActiveDietOutput {
  diet: ActiveDietDto
}
