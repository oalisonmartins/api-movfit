import { IsBoolean, IsOptional } from "class-validator"
import { DietGoal } from "generated/prisma/enums"
import { TransformBooleanQuery } from "src/common/decorators/transform-boolean-query.decorator"

export class GetDietsQueryDto {
  @IsOptional()
  @IsBoolean()
  @TransformBooleanQuery()
  isActive?: boolean
}

export class GetDietsResponseDto {
  id: string
  isActive: boolean
  goal: DietGoal
  createdAt: string
  totalCaloriesInKcal: number
  totalProteinsInGrams: number
  totalCarbsInGrams: number
  totalFatsInGrams: number
}
