import { ForbiddenException, Injectable } from "@nestjs/common"
import { RequestContextService } from "src/common/services/request-context.service"
import { GetDietPreferenceResponse } from "src/modules/diet/diet-preference/application/types/get-diet-preference.type"
import { DietPreferenceRepository } from "src/modules/diet/diet-preference/domain/repositories/diet-preference.repository"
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
      throw new ForbiddenException({
        message: "Complete sua conta para continuar.",
        code: "INCOMPLETE_PROFILE",
      })
    }

    return {
      dietPreference: DietPreferencePresenter.toHttp(dietPreference),
    }
  }
}
