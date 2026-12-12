import { Injectable } from "@nestjs/common"
import { IncompleteAccountError } from "src/application/errors/incomplete-account.error"
import { RequestContextService } from "src/shared/context/request-context.service"
import { DietPreferenceRepository } from "../../domain/repositories/diet-preference.repository"
import type { UpdateDietPreferenceInput, UpdateDietPreferenceOutput } from "../types/update-diet-preference.type"

@Injectable()
export class UpdateDietPreferenceUseCase {
  constructor(
    private readonly dietPreferenceRepository: DietPreferenceRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute({
    allergies,
    dietType,
    mealsPerDay,
    restrictions,
  }: UpdateDietPreferenceInput): Promise<UpdateDietPreferenceOutput> {
    const userId = this.requestContext.getUserId()

    const dietPreferences = await this.dietPreferenceRepository.findOne(userId)

    if (!dietPreferences) {
      throw new IncompleteAccountError()
    }

    const dietPreference = await this.dietPreferenceRepository.update(userId, {
      allergies,
      dietType,
      mealsPerDay,
      restrictions,
    })

    return { dietPreference }
  }
}
