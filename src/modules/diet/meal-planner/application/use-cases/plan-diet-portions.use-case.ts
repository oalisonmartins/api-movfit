import { Injectable } from "@nestjs/common"
import { IncompleteAccountError } from "src/application/errors/incomplete-account.error"
import { ProfileRepository } from "src/modules/profile/domain/repositories/profile.repository"
import { WorkoutPreferenceRepository } from "src/modules/workout/workout-preference/domain/repositories/workout-preference.repository"
import { RequestContextService } from "src/shared/context/request-context.service"
import { DietPreferenceRepository } from "../../../diet-preference/domain/repositories/diet-preference.repository"
import { MealPlannerService } from "../services/meal-planner.service"
import type { PlanDietPortionsInput, PlanDietPortionsOutput } from "../types/plan-diet-portions.type"
import { toPlanDietMeals } from "../utils/to-plan-diet-meals.util"
import { assertValidMealDrafts } from "../validators/assert-valid-meal-drafts.validator"

/**
 * Prévia do planejamento para o editor de dieta: calcula as quantidades dos alimentos sem quantidade, mostra quão perto
 * cada refeição ficou da meta e sugere alimentos para completar as que não fecharam. Nada é gravado.
 */
@Injectable()
export class PlanDietPortionsUseCase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly profileRepository: ProfileRepository,
    private readonly dietPreferenceRepository: DietPreferenceRepository,
    private readonly workoutPreferenceRepository: WorkoutPreferenceRepository,
    private readonly mealPlanner: MealPlannerService,
  ) {}

  async execute(input: PlanDietPortionsInput): Promise<PlanDietPortionsOutput> {
    const userId = this.requestContext.getUserId()

    const [profile, dietPreference, workoutPreference] = await Promise.all([
      this.profileRepository.findOne(userId),
      this.dietPreferenceRepository.findOne(userId),
      this.workoutPreferenceRepository.findOne(userId),
    ])

    if (!profile || !dietPreference || !workoutPreference) throw new IncompleteAccountError()

    assertValidMealDrafts(input.meals)

    const plan = await this.mealPlanner.planDiet({
      userId,
      profile,
      dietPreference,
      workoutPreference,
      meals: toPlanDietMeals(input.meals, profile.unitSystem),
      includeSuggestions: true,
    })

    return { unitSystem: profile.unitSystem, ...plan }
  }
}
