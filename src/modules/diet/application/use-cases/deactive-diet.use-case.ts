import { BadRequestException, Injectable } from "@nestjs/common"
import { RequestContextService } from "src/common/services/request-context.service"
import { DietRepository } from "src/modules/diet/domain/repositories/diet.repository"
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
      throw new BadRequestException({
        message: "Nenhuma dieta ativa foi encontrada, tente novamente.",
        code: "ACTIVE_DIET_NOT_FOUND",
      })
    }

    const nonActiveDiet = await this.dietRepository.update(activeDiet.id, {
      isActive: false,
    })

    return {
      dietId: nonActiveDiet.id,
    }
  }
}
