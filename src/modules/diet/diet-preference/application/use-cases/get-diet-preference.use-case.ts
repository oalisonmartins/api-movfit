import { Injectable } from "@nestjs/common"
import { IncompleteAccountError } from "src/application/errors/incomplete-account.error"
import { GetDietPreferenceResponse } from "src/modules/diet/diet-preference/application/types/get-diet-preference.type"
import { DietPreferenceRepository } from "src/modules/diet/diet-preference/domain/repositories/diet-preference.repository"
import { RequestContextService } from "src/shared/context/request-context.service"
import { DietPreferencePresenter } from "../../http/presenters/diet-preference.presenter"

@Injectable()
export class GetDietPreferenceUseCase {
  constructor(
    private readonly dietPreferenceRepository: DietPreferenceRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(): Promise<GetDietPreferenceResponse> {
    const userId = this.requestContext.getUserId()

    const dietPreference = await this.dietPreferenceRepository.findOne(userId)

    if (!dietPreference) {
      throw new IncompleteAccountError()
    }

    return {
      dietPreference: DietPreferencePresenter.toHttp(dietPreference),
    }
  }
}
