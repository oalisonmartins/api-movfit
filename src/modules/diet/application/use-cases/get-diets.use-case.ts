import { Injectable } from "@nestjs/common"
import { GetDietsOutput } from "src/modules/diet/application/types/get-diets.types"
import { DietRepository } from "src/modules/diet/domain/repositories/diet.repository"

@Injectable()
export class GetDietsUsecase {
  constructor(private readonly dietRepository: DietRepository) {}

  async execute(userId: string, isActive?: boolean): Promise<GetDietsOutput> {
    const diets = await this.dietRepository.findMany(userId, isActive)

    if (diets.length === 0) {
      return {
        diets: [],
      }
    }

    return {
      diets: diets.map(diet => ({
        id: diet.id,
        isActive: diet.isActive,
        goal: diet.goal,
        totalCalories: diet.totalCalories,
        totalProteinsInGrams: diet.totalProteinsInGrams,
        totalCarbohydratesInGrams: diet.totalCarbohydratesInGrams,
        totalFatsInGrams: diet.totalFatsInGrams,
        totalAddedSugarsInGrams: diet.totalAddedSugarsInGrams,
        totalFibersInGrams: diet.totalFibersInGrams,
        totalSugarsInGrams: diet.totalSugarsInGrams,
        updatedAt: diet.updatedAt,
        createdAt: diet.createdAt,
      })),
    }
  }
}
