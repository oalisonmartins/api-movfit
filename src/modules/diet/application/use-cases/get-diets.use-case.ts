import { Injectable } from '@nestjs/common'
import { DietRepository } from 'src/modules/diet/domain/repositories/diet.repository'
import { GetDietsOutput } from 'src/modules/diet/http/types/get-diets.types'

@Injectable()
export class GetDietsUseCase {
  constructor(private readonly dietRepository: DietRepository) {}

  async execute(userId: string, isActive?: boolean): Promise<GetDietsOutput[]> {
    const diets = await this.dietRepository.findMany(userId, isActive)

    if (diets.length === 0) {
      return []
    }

    return diets.map((diet) => ({
      id: diet.id,
      isActive: diet.isActive,
      goal: diet.goal,
      createdAt: diet.createdAt.toLocaleDateString('pt-BR', {
        timeZone: 'UTC',
      }),
      totalCaloriesInKcal: diet.totalCalorieInKcal,
      totalProteinsInGrams: diet.totalProteinInGrams,
      totalCarbsInGrams: diet.totalCarbInGrams,
      totalFatsInGrams: diet.totalFatInGrams,
    }))
  }
}
