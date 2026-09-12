import { Injectable } from "@nestjs/common"
import { WorkoutPreferenceRepository } from "src/modules/workout/workout-preference/domain/repositories/workout-preference.repository"
import { RequestContextService } from "src/shared/context/request-context.service"
import { SuggestedMeasurementMusclesPresenter } from "../../http/presenters/suggested-measurement-muscles.presenter"
import { GetSuggestedMeasurementMusclesOutput } from "../types/get-suggested-measurement-muscles.type"

@Injectable()
export class GetSuggestedMeasurementMusclesUseCase {
  constructor(
    private readonly workoutPreferenceRepository: WorkoutPreferenceRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(): Promise<GetSuggestedMeasurementMusclesOutput> {
    const userId = this.requestContext.getUserId()

    const workoutPreference = await this.workoutPreferenceRepository.findOne(userId)

    return SuggestedMeasurementMusclesPresenter.toHttp({
      emphasizedMuscles: workoutPreference?.emphasizedMuscles ?? [],
    })
  }
}
