import { ApiProperty } from "@nestjs/swagger"
import { Type } from "class-transformer"
import { IsDate } from "class-validator"
import {
  GetNutritionProgressInput,
  GetNutritionProgressOutput,
  NutritionDayType,
} from "src/modules/nutrition/application/types/get-nutrition-progress.type"

export class GetNutritionProgressRequestDto implements GetNutritionProgressInput {
  @IsDate()
  @Type(() => Date)
  date: Date
}

export class GetNutritionProgressResponseDto implements GetNutritionProgressOutput {
  nutritionProgress: {
    key: string
    label: string
    unit: string
    target: number
    consumed: number
    progress: number
  }[]

  @ApiProperty({
    enum: ["TRAINING", "REST"],
    nullable: true,
    description: "Tipo do dia usado na meta; null quando as metas por dia de treino/descanso estão desativadas",
  })
  dayType: NutritionDayType | null
}
