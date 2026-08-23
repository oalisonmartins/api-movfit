import { BadRequestException, ConflictException, Injectable } from "@nestjs/common"
import { RequestContextService } from "src/common/services/request-context.service"
import { WorkoutPreferenceRepository } from "src/modules/workout/workout-preference/domain/repositories/workout-preference.repository"
import { WorkoutPreferencePresenter } from "../../http/presenters/workout-preference.presenter"
import { CreateWorkoutPreferenceInput, CreateWorkoutPreferenceOutput } from "../types/create-workout-preference.type"

@Injectable()
export class CreateWorkoutPreferenceUseCase {
  constructor(
    private readonly workoutPreferenceRepository: WorkoutPreferenceRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(input: CreateWorkoutPreferenceInput): Promise<CreateWorkoutPreferenceOutput> {
    const userId = this.requestContext.getUserId()

    const existentWorkoutPreference = await this.workoutPreferenceRepository.findOne(userId)

    if (existentWorkoutPreference) {
      throw new ConflictException({
        message: "Você já tem preferências de treino definidas.",
        code: "WORKOUT_PREFERENCE_ALREADY_DEFINED",
      })
    }

    if (input.availableDaysPerWeek < 0 || input.availableDaysPerWeek > 7) {
      throw new BadRequestException({
        message: "Dias disponíveis por semana inválidos.",
        code: "INVALID_AVAILABLE_DAYS_PER_WEEK",
      })
    }

    const createdWorkoutPreference = await this.workoutPreferenceRepository.create(userId, {
      availableDaysPerWeek: input.availableDaysPerWeek,
      availableTimePerDayInSeconds: input.availableTimePerDayInSeconds,
      experienceLevel: input.experienceLevel,
      goal: input.goal,
      sessionsDuration: input.sessionsDuration,
      emphasizedMuscles: input.emphasizedMuscles,
    })

    return {
      workoutPreference: WorkoutPreferencePresenter.toHttp(createdWorkoutPreference),
    }
  }
}
