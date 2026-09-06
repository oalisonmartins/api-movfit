import { Injectable } from "@nestjs/common"
import { DietRepository } from "src/modules/diet/domain/repositories/diet.repository"
import { RequestContextService } from "src/shared/context/request-context.service"
import { ActiveDietNotFoundError } from "../errors/active-diet-not-found.error"
import { DeactiveDietOutput } from "../types/deactive-diet.type"

@Injectable()
export class DeactiveDietUseCase {
  constructor(
    private readonly dietRepository: DietRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(): Promise<DeactiveDietOutput> {
    const userId = this.requestContext.getUserId()

    const activeDiet = await this.dietRepository.findOne({
      userId,
      isActive: true,
    })

    if (!activeDiet) {
      throw new ActiveDietNotFoundError()
    }

    const nonActiveDiet = await this.dietRepository.update(activeDiet.id, {
      isActive: false,
    })

    return {
      dietId: nonActiveDiet.id,
    }
  }
}
