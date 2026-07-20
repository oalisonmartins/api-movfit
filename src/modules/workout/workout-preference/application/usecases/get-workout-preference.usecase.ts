import { Injectable, NotFoundException } from "@nestjs/common"
import { RequestContextService } from "src/common/services/request-context.service"

import { WorkoutPreferenceRepository } from "../../domain/repositories/workout-preference.repository"
import { WorkoutPreferencePresenter } from "../../http/presenters/workout-preference.presenter"
import { GetWorkoutPreferenceResponse } from "../types/get-workout-preference.type"

@Injectable()
export class GetWorkoutPreferenceUseCase {
  constructor(
    private readonly workoutPreferenceRepository: WorkoutPreferenceRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(): Promise<GetWorkoutPreferenceResponse> {
    const userId = this.requestContext.getUserId()

    const workoutPreference = await this.workoutPreferenceRepository.findOne(userId)

    if (!workoutPreference) {
      throw new NotFoundException({
        message: "Preferências de treino não encontradas.",
        code: "WORKOUT_PREFERENCE_NOT_FOUND",
      })
    }

    return {
      workoutPreference: WorkoutPreferencePresenter.toHttp(workoutPreference),
    }
  }
}
