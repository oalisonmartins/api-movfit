import { Injectable } from "@nestjs/common"
import { IncompleteAccountError } from "src/application/errors/incomplete-account.error"
import {
  UpdateDietPreferenceInput,
  UpdateDietPreferenceOutput,
} from "src/modules/diet/diet-preference/application/types/update-diet-preference.types"
import { DietPreferenceRepository } from "src/modules/diet/diet-preference/domain/repositories/diet-preference.repository"
import { RequestContextService } from "src/shared/context/request-context.service"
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
      throw new IncompleteAccountError()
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
