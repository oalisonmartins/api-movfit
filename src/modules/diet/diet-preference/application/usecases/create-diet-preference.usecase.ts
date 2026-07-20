import { ConflictException, Injectable } from "@nestjs/common"
import { RequestContextService } from "src/common/services/request-context.service"
import { DietPreferenceRepository } from "src/modules/diet/diet-preference/domain/repositories/diet-preference.repository"
import { DietPreferencePresenter } from "../../http/presenters/diet-preference.presenter"
import { CreateDietPreferenceRequest, CreateDietPreferenceResponse } from "../types/create-diet-preference.type"

@Injectable()
export class CreateDietPreferenceUseCase {
  constructor(
    private readonly dietPreferenceRepository: DietPreferenceRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(data: CreateDietPreferenceRequest): Promise<CreateDietPreferenceResponse> {
    const userId = this.requestContext.getUserId()

    const existentDietPreferences = await this.dietPreferenceRepository.findOne(userId)

    if (existentDietPreferences) {
      throw new ConflictException({
        message: "Você já tem preferências alimentares definidas.",
        code: "DIET_PREFERENCES_ALREADY_DEFINED",
      })
    }

    const dietPreference = await this.dietPreferenceRepository.create(userId, data)

    return {
      dietPreference: DietPreferencePresenter.toHttp(dietPreference),
    }
  }
}
