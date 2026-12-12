import { Injectable } from "@nestjs/common"
import { IncompleteAccountError } from "src/application/errors/incomplete-account.error"
import { ProfileRepository } from "src/modules/profile/domain/repositories/profile.repository"
import { WorkoutPreferenceRepository } from "src/modules/workout/workout-preference/domain/repositories/workout-preference.repository"
import { RequestContextService } from "src/shared/context/request-context.service"
import { DietPreferenceRepository } from "../../../diet-preference/domain/repositories/diet-preference.repository"
import { MealPlannerService } from "../services/meal-planner.service"
import type { PlanDietPortionsInput, PlanDietPortionsOutput } from "../types/plan-diet-portions.type"
import { toPlanDietMeals } from "../utils/portions/to-plan-diet-meals.util"
import { assertValidMealDrafts } from "../validators/assert-valid-meal-drafts.validator"

@Injectable()
export class PlanDietPortionsUseCase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly profileRepository: ProfileRepository,
    private readonly dietPreferenceRepository: DietPreferenceRepository,
    private readonly workoutPreferenceRepository: WorkoutPreferenceRepository,
    private readonly mealPlanner: MealPlannerService,
  ) {}

  async execute({ meals }: PlanDietPortionsInput): Promise<PlanDietPortionsOutput> {
    const userId = this.requestContext.getUserId()

    const [profile, dietPreference, workoutPreference] = await Promise.all([
      this.profileRepository.findOne(userId),
      this.dietPreferenceRepository.findOne(userId),
      this.workoutPreferenceRepository.findOne(userId),
    ])

    if (!profile || !dietPreference || !workoutPreference) {
      throw new IncompleteAccountError()
    }

    assertValidMealDrafts(meals)

    const unitSystem = profile.unitSystem

    const plan = await this.mealPlanner.planDiet({
      userId,
      profile,
      dietPreference,
      workoutPreference,
      meals: toPlanDietMeals(meals, unitSystem),
      includeSuggestions: true,
    })

    return { unitSystem, ...plan }
  }
}
