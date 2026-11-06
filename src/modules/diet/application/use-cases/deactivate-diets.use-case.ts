import { Injectable } from "@nestjs/common"
import { DietRepository } from "src/modules/diet/domain/repositories/diet.repository"
import { RequestContextService } from "src/shared/context/request-context.service"
import { ActiveDietNotFoundError } from "../errors/active-diet-not-found.error"

@Injectable()
export class DeactivateDietsUseCase {
  constructor(
    private readonly dietRepository: DietRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(): Promise<void> {
    const userId = this.requestContext.getUserId()

    const activeDiets = await this.dietRepository.findMany(userId, true)

    if (activeDiets.length === 0) {
      throw new ActiveDietNotFoundError()
    }

    const activeDietsIds = activeDiets.map(diet => diet.id)

    await this.dietRepository.deactivate(userId, activeDietsIds)
  }
}
