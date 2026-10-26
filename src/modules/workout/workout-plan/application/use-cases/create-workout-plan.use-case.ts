import { Injectable } from "@nestjs/common"
import { IncompleteAccountError } from "src/application/errors/incomplete-account.error"
import { ProfileRepository } from "src/modules/profile/domain/repositories/profile.repository"
import { WorkoutPreferenceRepository } from "src/modules/workout/workout-preference/domain/repositories/workout-preference.repository"
import { RequestContextService } from "src/shared/context/request-context.service"
import { TransactionRunner } from "src/shared/contracts/transaction.contract"
import { WorkoutPlanRepository } from "../../domain/repositories/workout-plan.repository"
import { WorkoutPlanPresenter } from "../../http/presenters/workout-plan.presenter"
import { CreateWorkoutPlanInput, CreateWorkoutPlanOutput } from "../types/create-workout-plan.type"
import { assertNoExercisesOnRestDay } from "../validators/assert-no-exercises-on-rest-day.validator"
import { assertTrainingDaysWithinAvailability } from "../validators/assert-training-days-within-availability.validator"
import { assertUniqueWeekDays } from "../validators/assert-unique-week-days.validator"
import { assertValidRepsRange } from "../validators/assert-valid-reps-range.validator"
import { assertWorkoutDaysDurationWithinAvailability } from "../validators/assert-workout-days-duration-within-availability.validator"

@Injectable()
export class CreateWorkoutPlanUseCase {
  constructor(
    private readonly workoutPlanRepository: WorkoutPlanRepository,
    private readonly workoutPreferenceRepository: WorkoutPreferenceRepository,
    private readonly profileRepository: ProfileRepository,
    private readonly requestContext: RequestContextService,
    private readonly transactionService: TransactionRunner,
  ) {}

  async execute(input: CreateWorkoutPlanInput): Promise<CreateWorkoutPlanOutput> {
    const userId = this.requestContext.getUserId()

    const [workoutPreferences, profile] = await Promise.all([
      this.workoutPreferenceRepository.findOne(userId),
      this.profileRepository.findOne(userId),
    ])

    if (!workoutPreferences || !profile) {
      throw new IncompleteAccountError()
    }

    assertUniqueWeekDays(input.workoutDays)
    assertTrainingDaysWithinAvailability({
      workoutDays: input.workoutDays,
      availableDaysPerWeek: workoutPreferences.availableDaysPerWeek,
    })
    assertWorkoutDaysDurationWithinAvailability({
      workoutDays: input.workoutDays,
      availableTimePerDayInSeconds: workoutPreferences.availableTimePerDayInSeconds,
    })
    assertNoExercisesOnRestDay(input.workoutDays)
    assertValidRepsRange(input.workoutDays)

    const createdWorkoutPlan = await this.transactionService.run(async () => {
      await this.workoutPlanRepository.deactivateActive(userId)

      return this.workoutPlanRepository.create({
        userId,
        name: input.name,
        goal: profile.goal,
        workoutDays: input.workoutDays,
      })
    })

    return {
      workoutPlan: WorkoutPlanPresenter.toHttp({ workoutPlan: createdWorkoutPlan }),
    }
  }
}
