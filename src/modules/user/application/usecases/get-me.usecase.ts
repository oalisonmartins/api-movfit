import { ForbiddenException, Injectable, NotFoundException } from "@nestjs/common"
import { RequestContextService } from "src/common/services/request-context.service"
import { DietPreferenceRepository } from "src/modules/diet/diet-preference/domain/repositories/diet-preference.repository"
import { ProfileRepository } from "src/modules/profile/domain/repositories/profile.repository"
import { WorkoutPreferenceRepository } from "src/modules/workout/workout-preference/domain/repositories/workout-preference.repository"

import { UserRepository } from "../../domain/repositories/user.repository"
import { GetMePresenter } from "../../http/presenters/get-me.presenter"
import { GetMeResponse } from "../types/me.type"

@Injectable()
export class GetMeUseCase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly userRepository: UserRepository,
    private readonly profileRepository: ProfileRepository,
    private readonly workoutPreferenceRepository: WorkoutPreferenceRepository,
    private readonly dietPreferenceRepository: DietPreferenceRepository,
  ) {}

  async execute(): Promise<GetMeResponse> {
    const userId = this.requestContext.getUserId()

    const user = await this.userRepository.findOneById(userId)

    if (!user) {
      throw new NotFoundException({
        message: "Nenhum usuário encontrado.",
        code: "USER_NOT_FOUND",
      })
    }

    const [profile, workoutPreferences, dietPreferences] = await Promise.all([
      this.profileRepository.findOne(userId),
      this.workoutPreferenceRepository.findOne(userId),
      this.dietPreferenceRepository.findOne(userId),
    ])

    const isCompleteAccount = profile && workoutPreferences && dietPreferences

    if (!isCompleteAccount) {
      throw new ForbiddenException({
        message: "Complete sua conta para continuar.",
        code: "INCOMPLETE_ACCOUNT",
      })
    }

    return GetMePresenter.toHttp({
      user,
      profile,
      dietPreferences,
      workoutPreferences,
    })
  }
}
