import { Injectable, NotFoundException } from "@nestjs/common"
import { RequestContextService } from "src/common/services/request-context.service"
import { DeleteDietInput, DeleteDietOutput } from "src/modules/diet/application/types/delete-diet.type"
import { DietRepository } from "src/modules/diet/domain/repositories/diet.repository"

@Injectable()
export class DeleteDietUseCase {
  constructor(
    private readonly dietRepository: DietRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute({ dietId }: DeleteDietInput): Promise<DeleteDietOutput> {
    const userId = this.requestContext.getUserId()

    const diet = await this.dietRepository.findOne({
      userId,
      id: dietId,
      isActive: true,
    })

    if (!diet) {
      throw new NotFoundException({
        message: "Você não possuí dieta ativa.",
        code: "ACTIVE_DIET_NOT_FOUND",
      })
    }

    const deletedDiet = await this.dietRepository.delete(diet.id, userId)

    return {
      dietId: deletedDiet.id,
    }
  }
}
