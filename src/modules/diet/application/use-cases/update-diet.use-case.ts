import { Injectable } from "@nestjs/common"
import { IncompleteAccountError } from "src/application/errors/incomplete-account.error"
import { UpdateDietInput } from "src/modules/diet/application/types/update-diet.type"
import { DietRepository } from "src/modules/diet/domain/repositories/diet.repository"
import { ProfileRepository } from "src/modules/profile/domain/repositories/profile.repository"
import { WorkoutPreferenceRepository } from "src/modules/workout/workout-preference/domain/repositories/workout-preference.repository"
import { RequestContextService } from "src/shared/context/request-context.service"
import { DietPreferenceRepository } from "../../diet-preference/domain/repositories/diet-preference.repository"
import { Diet } from "../../domain/entities/diet.entity"
import { MealPlannerService } from "../../meal-planner/application/services/meal-planner.service"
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
    private readonly dietPreferenceRepository: DietPreferenceRepository,
    private readonly workoutPreferenceRepository: WorkoutPreferenceRepository,
    private readonly mealPlanner: MealPlannerService,
  ) {}

  async execute(input: UpdateDietInput): Promise<Diet> {
    const userId = this.requestContext.getUserId()

    const diet = await this.dietRepository.findOne(userId, { id: input.dietId })

    if (diet === null) {
      throw new DietNotFoundError()
    }

    if (input.meals === undefined) {
      return this.dietRepository.update(userId, diet.id, { name: input.name })
    }

    const [profile, dietPreference, workoutPreference] = await Promise.all([
      this.profileRepository.findOne(userId),
      this.dietPreferenceRepository.findOne(userId),
      this.workoutPreferenceRepository.findOne(userId),
    ])

    if (profile === null) {
      throw new IncompleteAccountError()
    }

    const meals = await this.mealPlanner.completeMealAmounts({
      userId,
      profile,
      dietPreference,
      workoutPreference,
      meals: input.meals,
    })

    const computedMeals = await this.dietMeals.build({
      userId,
      language: profile.language,
      unitSystem: profile.unitSystem,
      meals,
    })

    const dietTotalMacros = calculateDietTotalMacros(computedMeals)

    return this.dietRepository.update(userId, diet.id, {
      name: input.name,
      meals: computedMeals,
      ...dietTotalMacros,
    })
  }
}
