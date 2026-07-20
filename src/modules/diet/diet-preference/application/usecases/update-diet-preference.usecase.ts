import { ForbiddenException, Injectable } from "@nestjs/common"
import { RequestContextService } from "src/common/services/request-context.service"
import {
  UpdateDietPreferenceRequest,
  UpdateDietPreferenceResponse,
} from "src/modules/diet/diet-preference/application/types/update-diet-preference.types"
import { DietPreferenceRepository } from "src/modules/diet/diet-preference/domain/repositories/diet-preference.repository"
import { DietPreferencePresenter } from "../../http/presenters/diet-preference.presenter"

@Injectable()
export class UpdateDietPreferenceUseCase {
  constructor(
    private readonly dietPreferenceRepository: DietPreferenceRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(data: UpdateDietPreferenceRequest): Promise<UpdateDietPreferenceResponse> {
    const userId = this.requestContext.getUserId()

    const dietPreferences = await this.dietPreferenceRepository.findOne(userId)

    if (!dietPreferences) {
      throw new ForbiddenException({
        message: "Complete sua conta para continuar.",
        code: "INCOMPLETE_ACCOUNT",
      })
    }

    const updatedDietPreference = await this.dietPreferenceRepository.update(userId, {
      allergies: data.allergies,
      dietType: data.dietType,
      generationType: data.generationType,
      goal: data.goal,
      mealsPerDay: data.mealsPerDay,
      restrictions: data.restrictions,
    })

    return {
      dietPreference: DietPreferencePresenter.toHttp(updatedDietPreference),
    }
  }
}
