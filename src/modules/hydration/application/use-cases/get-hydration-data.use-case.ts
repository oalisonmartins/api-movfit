import { ForbiddenException, Injectable } from "@nestjs/common"
import { RequestContextService } from "src/common/services/request-context.service"
import { DietPreferenceRepository } from "src/modules/diet/diet-preference/domain/repositories/diet-preference.repository"
import { ProfileRepository } from "src/modules/profile/domain/repositories/profile.repository"
import { WorkoutPreferenceRepository } from "src/modules/workout/workout-preference/domain/repositories/workout-preference.repository"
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

    if (!profile || !workoutPreference || !dietPreference) {
      throw new ForbiddenException({
        message: "Complete sua conta para continuar.",
        code: "COMPLETE_ACCOUNT_TO_CONTINUE",
      })
    }

    return HydrationDataPresenter.toHttp({ profile, workoutPreference })
  }
}
