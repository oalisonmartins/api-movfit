import { Injectable } from "@nestjs/common"
import { IncompleteAccountError } from "src/application/errors/incomplete-account.error"
import { RequestContextService } from "src/shared/context/request-context.service"
import { DietPreferenceRepository } from "../../domain/repositories/diet-preference.repository"
import type { GetDietPreferenceDetailsOutput } from "../types/get-diet-preference-details.type"

@Injectable()
export class GetDietPreferenceDetailsUseCase {
  constructor(
    private readonly dietPreferenceRepository: DietPreferenceRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(): Promise<GetDietPreferenceDetailsOutput> {
    const userId = this.requestContext.getUserId()

    const dietPreference = await this.dietPreferenceRepository.findOne(userId)

    if (!dietPreference) {
      throw new IncompleteAccountError()
    }

    return { dietPreference }
  }
}
