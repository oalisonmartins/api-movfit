import { Injectable } from "@nestjs/common"
import { DietPreferenceRepository } from "src/modules/diet/diet-preference/domain/repositories/diet-preference.repository"
import { RequestContextService } from "src/shared/context/request-context.service"
import { DietPreferencePresenter } from "../../http/presenters/diet-preference.presenter"
import { DietPreferenceAlreadyExistsError } from "../errors/diet-preference-already-exists.error"
import { CreateDietPreferenceInput, CreateDietPreferenceOutput } from "../types/create-diet-preference.type"

@Injectable()
export class CreateDietPreferenceUseCase {
  constructor(
    private readonly dietPreferenceRepository: DietPreferenceRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(input: CreateDietPreferenceInput): Promise<CreateDietPreferenceOutput> {
    const userId = this.requestContext.getUserId()

    const existentDietPreferences = await this.dietPreferenceRepository.findOne(userId)

    if (existentDietPreferences) {
      throw new DietPreferenceAlreadyExistsError()
    }

    const dietPreference = await this.dietPreferenceRepository.create(userId, {
      dietType: input.dietType,
      generationType: input.generationType,
      goal: input.goal,
      mealsPerDay: input.mealsPerDay,
      allergies: input.allergies,
      restrictions: input.restrictions,
    })

    return {
      dietPreference: DietPreferencePresenter.toHttp(dietPreference),
    }
  }
}
