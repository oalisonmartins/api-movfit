import { Injectable } from "@nestjs/common"
import { ActivateDietInput } from "src/modules/diet/application/types/activate-diet.type"
import { DietRepository } from "src/modules/diet/domain/repositories/diet.repository"
import { RequestContextService } from "src/shared/context/request-context.service"
import { DietNotFoundError } from "../errors/diet-not-found.error"

@Injectable()
export class ActivateDietUseCase {
  constructor(
    private readonly dietRepository: DietRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(input: ActivateDietInput): Promise<void> {
    const userId = this.requestContext.getUserId()

    const diet = await this.dietRepository.findOne(userId, {
      id: input.dietId,
    })

    if (diet === null) {
      throw new DietNotFoundError()
    }

    await this.dietRepository.activate(userId, diet.id)
  }
}
