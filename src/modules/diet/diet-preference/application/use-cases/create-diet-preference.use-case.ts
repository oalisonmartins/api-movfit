import { Injectable } from "@nestjs/common"
import { RequestContextService } from "src/shared/context/request-context.service"
import { DietPreferenceRepository } from "../../domain/repositories/diet-preference.repository"
import { DietPreferenceAlreadyExistsError } from "../errors/diet-preference-already-exists.error"
import type { CreateDietPreferenceInput, CreateDietPreferenceOutput } from "../types/create-diet-preference.type"

@Injectable()
export class CreateDietPreferenceUseCase {
  constructor(
    private readonly dietPreferenceRepository: DietPreferenceRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute({
    dietType,
    mealsPerDay,
    allergies,
    restrictions,
  }: CreateDietPreferenceInput): Promise<CreateDietPreferenceOutput> {
    const userId = this.requestContext.getUserId()

    const existentDietPreferences = await this.dietPreferenceRepository.findOne(userId)

    if (existentDietPreferences) {
      throw new DietPreferenceAlreadyExistsError()
    }

    const dietPreference = await this.dietPreferenceRepository.create(userId, {
      dietType,
      mealsPerDay,
      allergies,
      restrictions,
    })

    return { dietPreference }
  }
}
