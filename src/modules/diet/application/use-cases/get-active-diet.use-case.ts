import { Injectable } from "@nestjs/common"
import { ActiveDietNotFoundError } from "src/modules/diet/application/errors/active-diet-not-found.error"
import { GetActiveDietOutput } from "src/modules/diet/application/types/get-active-diet.type"
import { DietRepository } from "src/modules/diet/domain/repositories/diet.repository"
import { RequestContextService } from "src/shared/context/request-context.service"
import { ActiveDietPresenter } from "../../http/presenters/active-diet.presenter"

@Injectable()
export class GetActiveDietUseCase {
  constructor(
    private readonly dietRepository: DietRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(): Promise<GetActiveDietOutput> {
    const userId = this.requestContext.getUserId()
    const language = this.requestContext.getLanguage() ?? "pt"

    const diet = await this.dietRepository.findActiveWithMeals(userId)

    if (!diet) {
      throw new ActiveDietNotFoundError()
    }

    return {
      diet: ActiveDietPresenter.toHttp({ diet, language }),
    }
  }
}
