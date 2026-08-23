import { ForbiddenException, Injectable } from "@nestjs/common"
import { RequestContextService } from "src/common/services/request-context.service"
import {
  UpdateDietPreferenceInput,
  UpdateDietPreferenceOutput,
} from "src/modules/diet/diet-preference/application/types/update-diet-preference.types"
import { DietPreferenceRepository } from "src/modules/diet/diet-preference/domain/repositories/diet-preference.repository"
import { DietPreferencePresenter } from "../../http/presenters/diet-preference.presenter"

@Injectable()
export class UpdateDietPreferenceUseCase {
  constructor(
    private readonly dietPreferenceRepository: DietPreferenceRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(input: UpdateDietPreferenceInput): Promise<UpdateDietPreferenceOutput> {
    const userId = this.requestContext.getUserId()

    const dietPreferences = await this.dietPreferenceRepository.findOne(userId)

    if (!dietPreferences) {
      throw new ForbiddenException({
        message: "Complete sua conta para continuar.",
        code: "INCOMPLETE_ACCOUNT",
      })
    }

    const updatedDietPreference = await this.dietPreferenceRepository.update(userId, {
      allergies: input.allergies,
      dietType: input.dietType,
      generationType: input.generationType,
      goal: input.goal,
      mealsPerDay: input.mealsPerDay,
      restrictions: input.restrictions,
    })

    return {
      dietPreference: DietPreferencePresenter.toHttp(updatedDietPreference),
    }
  }
}
