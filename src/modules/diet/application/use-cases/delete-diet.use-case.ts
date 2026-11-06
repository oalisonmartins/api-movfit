import { Injectable } from "@nestjs/common"
import { DeleteDietInput, DeleteDietOutput } from "src/modules/diet/application/types/delete-diet.type"
import { DietRepository } from "src/modules/diet/domain/repositories/diet.repository"
import { RequestContextService } from "src/shared/context/request-context.service"
import { DietNotFoundError } from "../errors/diet-not-found.error"

@Injectable()
export class DeleteDietUseCase {
  constructor(
    private readonly dietRepository: DietRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(input: DeleteDietInput): Promise<DeleteDietOutput> {
    const userId = this.requestContext.getUserId()

    const diet = await this.dietRepository.findOne(userId, {
      id: input.dietId,
    })

    if (diet === null) {
      throw new DietNotFoundError()
    }

    const deletedDiet = await this.dietRepository.delete(userId, diet.id)

    return {
      dietId: deletedDiet.id,
    }
  }
}
