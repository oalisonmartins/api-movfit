import { Injectable } from "@nestjs/common"
import { IncompleteAccountError } from "src/application/errors/incomplete-account.error"
import { RequestContextService } from "src/shared/context/request-context.service"
import { SESSIONS_DURATION_IN_SECONDS } from "../../domain/constants/sessions-duration-in-seconds.constant"
import type { WorkoutPreference } from "../../domain/entities/workout-preference.entity"
import { WorkoutPreferenceRepository } from "../../domain/repositories/workout-preference.repository"
import type { UpdateWorkoutPreferenceInput } from "../types/update-workout-preference.type"
import { resolveAvailableWeekDays } from "../utils/resolve-available-week-days.util"

@Injectable()
export class UpdateWorkoutPreferenceUseCase {
  constructor(
    private readonly workoutPreferenceRepository: WorkoutPreferenceRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(input: UpdateWorkoutPreferenceInput): Promise<WorkoutPreference> {
    const userId = this.requestContext.getUserId()

    const workoutPreference = await this.workoutPreferenceRepository.findOne(userId)

    if (!workoutPreference) {
      throw new IncompleteAccountError()
    }

    const availableWeekDays =
      input.availableWeekDays === undefined
        ? undefined
        : resolveAvailableWeekDays({ availableWeekDays: input.availableWeekDays })

    return this.workoutPreferenceRepository.update({
      userId,
      experienceLevel: input.experienceLevel,
      sessionsDuration: input.sessionsDuration,
      availableTimePerDayInSeconds:
        input.sessionsDuration === undefined ? undefined : SESSIONS_DURATION_IN_SECONDS[input.sessionsDuration],
      availableWeekDays,
      availableDaysPerWeek: availableWeekDays?.length,
      emphasizedMuscles: input.emphasizedMuscles,
      trainingStyle: input.trainingStyle,
      weeklyCardioMinutes: input.weeklyCardioMinutes,
    })
  }
}
