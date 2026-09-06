import { Type } from "class-transformer"
import { IsDate } from "class-validator"
import { GetNutritionEntriesInput, GetNutritionEntriesOutput } from "../../application/types/get-nutrition-entries.type"
import { NutritionEntryDto } from "./nutrition-entry.dto"

export class GetNutritionEntriesRequestDto implements GetNutritionEntriesInput {
  @IsDate()
  @Type(() => Date)
  from: Date

  @IsDate()
  @Type(() => Date)
  to: Date
}

export class GetNutritionEntriesResponseDto implements GetNutritionEntriesOutput {
  nutritionEntries: Omit<NutritionEntryDto, "food">[]
}
