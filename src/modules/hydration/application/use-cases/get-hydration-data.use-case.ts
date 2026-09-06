import { Injectable } from "@nestjs/common"
import { IncompleteAccountError } from "src/application/errors/incomplete-account.error"
import { DietPreferenceRepository } from "src/modules/diet/diet-preference/domain/repositories/diet-preference.repository"
import { ProfileRepository } from "src/modules/profile/domain/repositories/profile.repository"
import { WorkoutPreferenceRepository } from "src/modules/workout/workout-preference/domain/repositories/workout-preference.repository"
import { RequestContextService } from "src/shared/context/request-context.service"
import { HydrationDataPresenter } from "../../http/presenters/hydration-data.presenter"

@Injectable()
export class GetHydrationDataUseCase {
  constructor(
    private readonly profileRepository: ProfileRepository,
    private readonly workoutPreferenceRepository: WorkoutPreferenceRepository,
    private readonly dietPreferenceRepository: DietPreferenceRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute() {
    const userId = this.requestContext.getUserId()

    const [profile, workoutPreference, dietPreference] = await Promise.all([
      this.profileRepository.findOne(userId),
      this.workoutPreferenceRepository.findOne(userId),
      this.dietPreferenceRepository.findOne(userId),
    ])

    const isIncompleteAccount = !profile || !workoutPreference || !dietPreference

    if (isIncompleteAccount) {
      throw new IncompleteAccountError()
    }

    return HydrationDataPresenter.toHttp({ profile, workoutPreference })
  }
}
