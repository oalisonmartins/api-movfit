import { Injectable } from "@nestjs/common"
import { IncompleteAccountError } from "src/application/errors/incomplete-account.error"
import { DietPreferenceRepository } from "src/modules/diet/diet-preference/domain/repositories/diet-preference.repository"
import { MacroTargetService } from "src/modules/macro-target/application/services/macro-target.service"
import { GetNutritionProgressInput } from "src/modules/nutrition/application/types/get-nutrition-progress.type"
import { ProfileRepository } from "src/modules/profile/domain/repositories/profile.repository"
import { WorkoutPreferenceRepository } from "src/modules/workout/workout-preference/domain/repositories/workout-preference.repository"
import { RequestContextService } from "src/shared/context/request-context.service"
import { NutritionLogService } from "../../nutrition-log/application/services/nutrition-log.service"
import { NutritionProgressPresenter } from "../../nutrition-log/http/presenters/nutrition-progress.presenter"

@Injectable()
export class GetNutritionProgressUseCase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly nutritionLogService: NutritionLogService,
    private readonly macroTargetService: MacroTargetService,
    private readonly dietPreferenceRepository: DietPreferenceRepository,
    private readonly profileRepository: ProfileRepository,
    private readonly workoutPreferenceRepository: WorkoutPreferenceRepository,
  ) {}

  async execute(input: GetNutritionProgressInput) {
    const userId = this.requestContext.getUserId()

    const [dietPreference, profile, workoutPreference] = await Promise.all([
      this.dietPreferenceRepository.findOne(userId),
      this.profileRepository.findOne(userId),
      this.workoutPreferenceRepository.findOne(userId),
    ])

    const isIncompleteAccount = !dietPreference || !profile || !workoutPreference

    if (isIncompleteAccount) {
      throw new IncompleteAccountError()
    }

    const { macroTarget } = await this.macroTargetService.getOrCalculate({
      userId,
      profile,
      dietPreference,
      workoutPreference,
    })

    const nutritionLog = await this.nutritionLogService.findOrCreate(userId, input.date)

    return {
      nutritionProgress: NutritionProgressPresenter.toHttp({
        nutritionLog,
        macroTarget,
      }),
    }
  }
}
