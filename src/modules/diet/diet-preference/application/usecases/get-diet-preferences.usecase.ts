import { ForbiddenException, Injectable } from "@nestjs/common"
import { RequestContextService } from "src/common/services/request-context.service"
import { GetDietPreferenceResponse } from "src/modules/diet/diet-preference/application/types/get-diet-preferences.type"
import { DietPreferenceRepository } from "src/modules/diet/diet-preference/domain/repositories/diet-preference.repository"

@Injectable()
export class GetDietPreferencesUseCase {
  constructor(
    private readonly dietPreferenceRepository: DietPreferenceRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(): Promise<GetDietPreferenceResponse> {
    const userId = this.requestContext.getUserId()

    const dietPreferences = await this.dietPreferenceRepository.findOne(userId)

    if (!dietPreferences) {
      throw new ForbiddenException({
        message: "Complete sua conta para continuar.",
        code: "INCOMPLETE_PROFILE",
      })
    }

    return {
      dietPreferences: {
        id: dietPreferences.id,
        goal: dietPreferences.goal,
        generationType: dietPreferences.generationType,
        allergies: dietPreferences.allergies,
        dietType: dietPreferences.dietType,
        mealsPerDay: dietPreferences.mealsPerDay,
        restrictions: dietPreferences.restrictions,
        createdAt: dietPreferences.createdAt,
        updatedAt: dietPreferences.updatedAt,
      },
    }
  }
}
