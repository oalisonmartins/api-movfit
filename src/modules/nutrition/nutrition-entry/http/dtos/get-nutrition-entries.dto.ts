import { Type } from "class-transformer"
import { IsDate } from "class-validator"
import type { UnitSystem } from "src/shared/enums/unit-system.enum"
import { GetNutritionEntriesInput, GetNutritionEntriesOutput } from "../../application/types/get-nutrition-entries.type"
import { NutritionEntriesHttpOutput } from "../presenters/nutrition-entries.presenter"

export class GetNutritionEntriesRequestDto implements GetNutritionEntriesInput {
  @IsDate()
  @Type(() => Date)
  from: Date

  @IsDate()
  @Type(() => Date)
  to: Date
}

type NutritionEntryListItem = NutritionEntriesHttpOutput[number]

class NutritionEntryMacrosDto {
  calories: number
  carbohydratesInGrams: number | null
  fatsInGrams: number | null
  proteinsInGrams: number | null
  fibersInGrams: number | null
  addedSugarsInGrams: number | null
  totalSugarsInGrams: number | null
}

class NutritionEntryFoodDto {
  id: string
  name: string
}

class NutritionEntryListItemDto implements NutritionEntryListItem {
  id: string
  date: Date
  dietId: string
  mealId: string
  /** Quantidade em g (METRIC) ou oz (IMPERIAL); os macros seguem sempre em gramas. */
  amountConsumed: number
  macros: NutritionEntryMacrosDto
  food: NutritionEntryFoodDto
}

export class GetNutritionEntriesResponseDto implements GetNutritionEntriesOutput {
  unitSystem: UnitSystem
  nutritionEntries: NutritionEntryListItemDto[]
}
