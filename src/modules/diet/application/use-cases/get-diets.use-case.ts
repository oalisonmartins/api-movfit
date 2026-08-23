import { Injectable } from "@nestjs/common"
import { RequestContextService } from "src/common/services/request-context.service"
import { GetDietsInput, GetDietsOutput } from "src/modules/diet/application/types/get-diets.type"
import { DietRepository } from "src/modules/diet/domain/repositories/diet.repository"
import { DietPresenter } from "../../http/presenters/diet.presenter"

@Injectable()
export class GetDietsUseCase {
  constructor(
    private readonly dietRepository: DietRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute({ isActive }: GetDietsInput): Promise<GetDietsOutput> {
    const userId = this.requestContext.getUserId()

    const diets = await this.dietRepository.findMany(userId, isActive)

    if (diets.length === 0) {
      return {
        diets: [],
      }
    }

    return {
      diets: diets.map(diet => DietPresenter.toHttp({ diet })),
    }
  }
}
