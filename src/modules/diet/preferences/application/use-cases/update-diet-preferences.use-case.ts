import { Injectable, NotFoundException } from "@nestjs/common";
import { RequestContextService } from "src/common/services/request-context.service";
import { UpdateDietPreferencesInput } from "src/modules/diet/preferences/application/types/update-diet-preferences.types";
import { DietPreferenceRepository } from "src/modules/diet/preferences/domain/repositories/diet-preferences.repository";

@Injectable()
export class UpdateDietPreferencesUseCase {
  constructor(
    private readonly dietPreferenceRepository: DietPreferenceRepository,
    private readonly requestContext: RequestContextService
  ) {}

  async execute(input: UpdateDietPreferencesInput) {
    const userId = this.requestContext.getUserId();

    const currentPreferences = await this.dietPreferenceRepository.findOne(userId);

    if (!currentPreferences) {
      throw new NotFoundException({
        message: "Você não possui preferências alimentares definidass",
        code: "DIET_PREFERENCES_NOT_FOUND",
      });
    }

    const updatedPreferences = await this.dietPreferenceRepository.update(userId, input);

    return {
      id: updatedPreferences.id,
      goal: updatedPreferences.goal,
      generationType: updatedPreferences.generationType,
      updatedAt: updatedPreferences.updatedAt,
    };
  }
}
