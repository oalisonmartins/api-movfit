import { Injectable } from "@nestjs/common"
import { DietRepository } from "src/modules/diet/domain/repositories/diet.repository"
import { RequestContextService } from "src/shared/context/request-context.service"
import { Diet } from "../../domain/entities/diet.entity"

@Injectable()
export class GetActiveDietsUseCase {
  constructor(
    private readonly dietRepository: DietRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(): Promise<Diet[]> {
    const userId = this.requestContext.getUserId()

    const activeDiets = await this.dietRepository.findMany(userId, true)

    return activeDiets
  }
}
