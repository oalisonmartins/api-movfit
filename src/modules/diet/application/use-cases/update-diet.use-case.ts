import { Injectable } from "@nestjs/common"
import { IncompleteAccountError } from "src/application/errors/incomplete-account.error"
import { UpdateDietInput } from "src/modules/diet/application/types/update-diet.type"
import { DietRepository } from "src/modules/diet/domain/repositories/diet.repository"
import { ProfileRepository } from "src/modules/profile/domain/repositories/profile.repository"
import { RequestContextService } from "src/shared/context/request-context.service"
import { Diet } from "../../domain/entities/diet.entity"
import { DietNotFoundError } from "../errors/diet-not-found.error"
import { DietMealsService } from "../services/diet-meals.service"
import { calculateDietTotalMacros } from "../utils/calculate-diet-total-macros.util"

@Injectable()
export class UpdateDietUseCase {
  constructor(
    private readonly dietRepository: DietRepository,
    private readonly profileRepository: ProfileRepository,
    private readonly requestContext: RequestContextService,
    private readonly dietMeals: DietMealsService,
  ) {}

  async execute(input: UpdateDietInput): Promise<Diet> {
    const userId = this.requestContext.getUserId()

    const [profile, diet] = await Promise.all([
      this.profileRepository.findOne(userId),
      this.dietRepository.findOne(userId, { id: input.dietId }),
    ])

    if (profile === null) {
      throw new IncompleteAccountError()
    }

    if (diet === null) {
      throw new DietNotFoundError()
    }

    const computedMeals = await this.dietMeals.build({
      userId,
      language: profile.language,
      unitSystem: profile.unitSystem,
      meals: input.meals,
    })

    const dietTotalMacros = calculateDietTotalMacros(computedMeals)

    const updatedDiet = await this.dietRepository.update(userId, diet.id, {
      name: input.name,
      meals: computedMeals,
      ...dietTotalMacros,
    })

    return updatedDiet
  }
}
