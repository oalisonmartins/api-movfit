import { Injectable, NotFoundException } from '@nestjs/common'
import { DietRepository } from 'src/modules/diet/domain/repositories/diet.repository'
import { DeleteDietInput, DeleteDietOutput } from 'src/modules/diet/http/types/delete-diet.types'

@Injectable()
export class DeleteDietUsecase {
  constructor(private readonly dietRepository: DietRepository) {}

  async execute(input: DeleteDietInput): Promise<DeleteDietOutput> {
    const diet = await this.dietRepository.findOne(input.dietId, input.userId)

    if (!diet) {
      throw new NotFoundException({
        message: 'Você não possuí dieta ativa.',
        code: 'ACTIVE_DIET_NOT_FOUND',
      })
    }

    const deletedDiet = await this.dietRepository.delete(diet.id, input.userId)

    return { dietId: deletedDiet.id }
  }
}
