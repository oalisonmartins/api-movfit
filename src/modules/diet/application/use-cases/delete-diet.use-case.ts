import { Injectable } from "@nestjs/common"
import { DeleteDietInput, DeleteDietOutput } from "src/modules/diet/application/types/delete-diet.type"
import { DietRepository } from "src/modules/diet/domain/repositories/diet.repository"
import { RequestContextService } from "src/shared/context/request-context.service"
import { ActiveDietNotFoundError } from "../errors/active-diet-not-found.error"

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
      throw new ActiveDietNotFoundError()
    }

    const deletedDiet = await this.dietRepository.delete(diet.id, userId)

    return {
      dietId: deletedDiet.id,
    }
  }
}
