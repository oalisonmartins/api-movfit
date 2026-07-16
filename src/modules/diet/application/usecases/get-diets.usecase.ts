import { Injectable } from "@nestjs/common";
import { DietRepository } from "src/modules/diet/domain/repositories/diet.repository";
import { GetDietsOutput } from "src/modules/diet/http/types/get-diets.types";

@Injectable()
export class GetDietsUsecase {
  constructor(private readonly dietRepository: DietRepository) {}

  async execute(userId: string, isActive?: boolean): Promise<GetDietsOutput> {
    const diets = await this.dietRepository.findMany(userId, isActive);

    if (diets.length === 0) {
      return {
        diets: [],
      };
    }

    return {
      diets: diets.map((diet) => ({
        id: diet.id,
        isActive: diet.isActive,
        goal: diet.goal,
        totalCaloriesInKcal: diet.totalCaloriesInKcal,
        totalProteinsInGrams: diet.totalProteinsInGrams,
        totalCarbsInGrams: diet.totalCarbsInGrams,
        totalFatsInGrams: diet.totalFatsInGrams,
        updatedAt: diet.updatedAt,
        createdAt: diet.createdAt,
      })),
    };
  }
}
