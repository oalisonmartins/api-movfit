import { Injectable } from "@nestjs/common"
import { IncompleteAccountError } from "src/application/errors/incomplete-account.error"
import { RequestContextService } from "src/shared/context/request-context.service"
import { WorkoutPreferenceRepository } from "../../domain/repositories/workout-preference.repository"
import { WorkoutPreferencePresenter } from "../../http/presenters/workout-preference.presenter"
import { GetWorkoutPreferenceOutput } from "../types/get-workout-preference.type"

@Injectable()
export class GetWorkoutPreferenceUseCase {
  constructor(
    private readonly workoutPreferenceRepository: WorkoutPreferenceRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(): Promise<GetWorkoutPreferenceOutput> {
    const userId = this.requestContext.getUserId()

    const workoutPreference = await this.workoutPreferenceRepository.findOne(userId)

    if (!workoutPreference) {
      throw new IncompleteAccountError()
    }

    return {
      workoutPreference: WorkoutPreferencePresenter.toHttp(workoutPreference),
    }
  }
}
