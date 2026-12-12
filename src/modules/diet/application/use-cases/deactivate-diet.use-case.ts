import { Injectable } from "@nestjs/common"
import { DietRepository } from "src/modules/diet/domain/repositories/diet.repository"
import { RequestContextService } from "src/shared/context/request-context.service"
import { DietNotFoundError } from "../errors/diet-not-found.error"
import { DeactivateDietInput } from "../types/deactivate-diet.type"

@Injectable()
export class DeactivateDietUseCase {
  constructor(
    private readonly dietRepository: DietRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(input: DeactivateDietInput): Promise<void> {
    const userId = this.requestContext.getUserId()

    const diet = await this.dietRepository.findOne(userId, {
      id: input.dietId,
    })

    if (diet === null) {
      throw new DietNotFoundError()
    }

    if (!diet.isActive) {
      return
    }

    await this.dietRepository.deactivate(userId, diet.id)
  }
}
