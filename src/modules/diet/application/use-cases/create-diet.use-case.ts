import { Injectable } from "@nestjs/common"
import { IncompleteAccountError } from "src/application/errors/incomplete-account.error"
import { CreateDietInput } from "src/modules/diet/application/types/create-diet.type"
import { MacroTargetService } from "src/modules/macro-target/application/services/macro-target.service"
import { ProfileRepository } from "src/modules/profile/domain/repositories/profile.repository"
import { WorkoutPreferenceRepository } from "src/modules/workout/workout-preference/domain/repositories/workout-preference.repository"
import { RequestContextService } from "src/shared/context/request-context.service"
import { DietPreferenceRepository } from "../../diet-preference/domain/repositories/diet-preference.repository"
import { Diet } from "../../domain/entities/diet.entity"
import { DietRepository } from "../../domain/repositories/diet.repository"
import { MealPlannerService } from "../../meal-planner/application/services/meal-planner.service"
import { DietMealsService } from "../services/diet-meals.service"
import { calculateDietTotalMacros } from "../utils/calculate-diet-total-macros.util"

@Injectable()
export class CreateDietUseCase {
  constructor(
    private readonly dietRepository: DietRepository,
    private readonly requestContext: RequestContextService,
    private readonly dietPreferenceRepository: DietPreferenceRepository,
    private readonly profileRepository: ProfileRepository,
    private readonly workoutPreferenceRepository: WorkoutPreferenceRepository,
    private readonly dietMeals: DietMealsService,
    private readonly macroTarget: MacroTargetService,
    private readonly mealPlanner: MealPlannerService,
  ) {}

  async execute(input: CreateDietInput): Promise<Diet> {
    const userId = this.requestContext.getUserId()

    const [profile, dietPreference, workoutPreference] = await Promise.all([
      this.profileRepository.findOne(userId),
      this.dietPreferenceRepository.findOne(userId),
      this.workoutPreferenceRepository.findOne(userId),
    ])

    const isIncompleteAccount = !profile || !dietPreference || !workoutPreference

    if (isIncompleteAccount) {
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

    const { macroTarget } = await this.macroTarget.getOrCalculate({
      userId,
      profile,
      workoutPreference,
    })

    const createdDiet = await this.dietRepository.create({
      userId,
      name: input.name,
      macroTargetId: macroTarget.id,
      goal: profile.goal,
      meals: computedMeals,
      ...dietTotalMacros,
    })

    return createdDiet
  }
}
