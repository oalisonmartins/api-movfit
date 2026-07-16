import { Injectable, NotFoundException } from '@nestjs/common'
import { RequestContextService } from 'src/common/services/request-context.service'
import {
  UpdateDietPreferenceInput,
  UpdateDietPreferenceOutput,
} from 'src/modules/diet/diet-preference/application/types/update-diet-preferences.types'
import { DietPreferenceRepository } from 'src/modules/diet/diet-preference/domain/repositories/diet-preference.repository'

@Injectable()
export class UpdateDietPreferencesUsecase {
  constructor(
    private readonly dietPreferenceRepository: DietPreferenceRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(input: UpdateDietPreferenceInput): Promise<UpdateDietPreferenceOutput> {
    const userId = this.requestContext.getUserId()

    const dietPreference = await this.dietPreferenceRepository.findOne(userId)

    if (!dietPreference) {
      throw new NotFoundException({
        message: 'Nenhuma preferência alimentar encontrada.',
        code: 'DIET_PREFERENCE_NOT_FOUND',
      })
    }

    const updatedDietPreferences = await this.dietPreferenceRepository.update(userId, input)

    return {
      dietPreferences: {
        id: updatedDietPreferences.id,
        goal: updatedDietPreferences.goal,
        generationType: updatedDietPreferences.generationType,
        updatedAt: updatedDietPreferences.updatedAt,
      },
    }
  }
}
