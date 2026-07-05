import { ConflictException, Injectable } from "@nestjs/common";
import { RequestContextService } from "src/common/services/request-context.service";
import { DietPreferenceRepository } from "src/modules/diet/preferences/domain/repositories/diet-preferences.repository";
import {
  SetDietPreferencesInput,
  SetDietPreferencesOutput,
} from "src/modules/onboarding/application/types/set-diet-preferences.type";

@Injectable()
export class SetDietPreferencesUsecase {
  constructor(
    private readonly dietPreferenceRepository: DietPreferenceRepository,
    private readonly requestContext: RequestContextService
  ) {}

  async execute(input: SetDietPreferencesInput): Promise<SetDietPreferencesOutput> {
    const userId = this.requestContext.getUserId();

    const existingDietPreferences = await this.dietPreferenceRepository.findOne(userId);

    if (existingDietPreferences) {
      throw new ConflictException({
        message: "Preferências alimentares já definidas.",
        code: "DIET_PREFERENCES_ALREADY_EXIST",
      });
    }

    const dietPreferences = await this.dietPreferenceRepository.create(userId, input);

    return {
      dietPreferences: {
        id: dietPreferences.id,
        dietGoal: dietPreferences.goal,
        generationType: dietPreferences.generationType,
      },
    };
  }
}
