import { ForbiddenException, Injectable } from "@nestjs/common"
import { RequestContextService } from "src/common/services/request-context.service"
import {
  UpdateDietPreferenceRequest,
  UpdateDietPreferenceResponse,
} from "src/modules/diet/diet-preference/application/types/update-diet-preferences.types"
import { DietPreferenceRepository } from "src/modules/diet/diet-preference/domain/repositories/diet-preference.repository"

@Injectable()
export class UpdateDietPreferencesUseCase {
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

    const updatedDietPreferences = await this.dietPreferenceRepository.update(userId, {
      allergies: data.allergies,
      dietType: data.dietType,
      generationType: data.generationType,
      goal: data.goal,
      mealsPerDay: data.mealsPerDay,
      restrictions: data.restrictions,
    })

    return {
      dietPreferences: {
        id: updatedDietPreferences.id,
        goal: updatedDietPreferences.goal,
        generationType: updatedDietPreferences.generationType,
        allergies: updatedDietPreferences.allergies,
        dietType: updatedDietPreferences.dietType,
        mealsPerDay: updatedDietPreferences.mealsPerDay,
        restrictions: updatedDietPreferences.restrictions,
      },
    }
  }
}
