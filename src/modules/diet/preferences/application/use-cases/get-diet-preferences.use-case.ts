import { Injectable } from "@nestjs/common";
import { RequestContextService } from "src/common/services/request-context.service";
import { DietPreferences } from "src/modules/diet/preferences/application/types/diet-preferences.types";
import { DietPreferenceRepository } from "src/modules/diet/preferences/domain/repositories/diet-preferences.repository";

@Injectable()
export class GetDietPreferencesUseCase {
  constructor(
    private readonly dietPreferenceRepository: DietPreferenceRepository,
    private readonly requestContext: RequestContextService
  ) {}

  async execute(): Promise<DietPreferences | null> {
    const userId = this.requestContext.getUserId();

    const dietPreferences = await this.dietPreferenceRepository.findOne(userId);

    if (!dietPreferences) {
      return null;
    }

    return {
      id: dietPreferences.id,
      goal: dietPreferences.goal,
      generationType: dietPreferences.generationType,
      createdAt: dietPreferences.createdAt,
      updatedAt: dietPreferences.updatedAt,
    };
  }
}
