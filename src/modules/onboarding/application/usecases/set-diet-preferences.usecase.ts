import { ConflictException, Injectable } from "@nestjs/common"
import { RequestContextService } from "src/common/services/request-context.service"
import { DietPreferenceRepository } from "src/modules/diet/diet-preference/domain/repositories/diet-preference.repository"
import {
  SetDietPreferencesRequest,
  SetDietPreferencesResponse,
} from "src/modules/onboarding/application/types/set-diet-preferences.type"

@Injectable()
export class SetDietPreferencesUseCase {
  constructor(
    private readonly dietPreferenceRepository: DietPreferenceRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(input: SetDietPreferencesRequest): Promise<SetDietPreferencesResponse> {
    const userId = this.requestContext.getUserId()

    const existingDietPreferences = await this.dietPreferenceRepository.findOne(userId)

    if (existingDietPreferences) {
      throw new ConflictException({
        message: "Você já tem preferências alimentares definidas.",
        code: "DIET_PREFERENCES_ALREADY_DEFINED",
      })
    }

    const dietPreferences = await this.dietPreferenceRepository.create(userId, input)

    return {
      dietPreferences: {
        id: dietPreferences.id,
        userId: dietPreferences.userId,
        allergies: dietPreferences.allergies,
        goal: dietPreferences.goal,
        generationType: dietPreferences.generationType,
        dietType: dietPreferences.dietType,
        mealsPerDay: dietPreferences.mealsPerDay,
        restrictions: dietPreferences.restrictions,
        updatedAt: dietPreferences.updatedAt,
        createdAt: dietPreferences.createdAt,
      },
    }
  }
}
