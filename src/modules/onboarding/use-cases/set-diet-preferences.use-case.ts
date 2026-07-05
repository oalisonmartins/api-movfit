import { Injectable } from '@nestjs/common'
import { RequestContextService } from 'src/common/services/request-context.service'
import { DietPreferencesRepository } from 'src/modules/diet/preferences/domain/repositories/diet-preferences.repository'
import { SetDietPreferenceInput } from 'src/modules/onboarding/types/set-diets-preference.types'

@Injectable()
export class SetDietPreferencesUseCase {
  constructor(
    private readonly dietPreferencesRepository: DietPreferencesRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(input: SetDietPreferenceInput) {
    const userId = this.requestContext.getUserId()

    const existingDietPreference = await this.dietPreferencesRepository.findOne(userId)

    if (existingDietPreference) {
      return {
        id: existingDietPreference.id,
        goal: existingDietPreference.goal,
        generationType: existingDietPreference.generationType,
        updatedAt: existingDietPreference.updatedAt,
      }
    }

    const dietPreference = await this.dietPreferencesRepository.create(userId, input)

    return {
      id: dietPreference.id,
      goal: dietPreference.goal,
      generationType: dietPreference.generationType,
      updatedAt: dietPreference.updatedAt,
    }
  }
}
