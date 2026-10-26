import { Injectable } from "@nestjs/common"
import { UserNotFoundError } from "src/application/errors/user-not-found.error"
import { assertUniqueMeasurementSites } from "src/modules/body-measurement/application/validators/assert-unique-measurement-sites.validator"
import { BodyMeasurementLogRepository } from "src/modules/body-measurement/domain/repositories/body-measurement-log.repository"
import { BodyMeasurementLogPresenter } from "src/modules/body-measurement/http/presenters/body-measurement-log.presenter"
import { DietPreferenceRepository } from "src/modules/diet/diet-preference/domain/repositories/diet-preference.repository"
import { DietPreferencePresenter } from "src/modules/diet/diet-preference/http/presenters/diet-preference.presenter"
import { ProfileRepository } from "src/modules/profile/domain/repositories/profile.repository"
import { ProfilePresenter } from "src/modules/profile/http/presenters/profile.presenter"
import { UserRepository } from "src/modules/user/domain/repositories/user.repository"
import { WeightLogRepository } from "src/modules/weight-log/domain/repositories/weight-log.repository"
import { WeightLogPresenter } from "src/modules/weight-log/http/presenters/weight-log.presenter"
import { assertValidAvailableDaysPerWeek } from "src/modules/workout/workout-preference/application/validators/assert-valid-available-days-per-week.validator"
import { WorkoutPreferenceRepository } from "src/modules/workout/workout-preference/domain/repositories/workout-preference.repository"
import { WorkoutPreferencePresenter } from "src/modules/workout/workout-preference/http/presenters/workout-preference.presenter"
import { RequestContextService } from "src/shared/context/request-context.service"
import { TransactionRunner } from "src/shared/contracts/transaction.contract"
import { getTodayInTimezone } from "src/shared/utils/get-today-in-timezone.util"
import { toCalendarDay } from "src/shared/utils/to-calendar-day.util"
import { OnboardingAlreadyCompletedError } from "../errors/onboarding-already-completed.error"
import { CompleteOnboardingSetupInput, CompleteOnboardingSetupOutput } from "../types/complete-onboarding-setup.type"

@Injectable()
export class CompleteOnboardingSetupUseCase {
  constructor(
    private readonly transaction: TransactionRunner,
    private readonly userRepository: UserRepository,
    private readonly profileRepository: ProfileRepository,
    private readonly dietPreferenceRepository: DietPreferenceRepository,
    private readonly workoutPreferenceRepository: WorkoutPreferenceRepository,
    private readonly bodyMeasurementLogRepository: BodyMeasurementLogRepository,
    private readonly weightLogRepository: WeightLogRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(input: CompleteOnboardingSetupInput): Promise<CompleteOnboardingSetupOutput> {
    const userId = this.requestContext.getUserId()
    const user = await this.userRepository.findOneById(userId)

    if (!user) {
      throw new UserNotFoundError()
    }

    if (user.hasCompletedOnboarding) {
      throw new OnboardingAlreadyCompletedError()
    }

    assertValidAvailableDaysPerWeek(input.workoutPreference.availableDaysPerWeek)

    const measurements = input.bodyMeasurement?.measurements ?? []
    assertUniqueMeasurementSites(measurements)

    const measurementDate = input.bodyMeasurement?.date
      ? toCalendarDay(input.bodyMeasurement.date)
      : getTodayInTimezone(input.profile.timezone)

    return this.transaction.run(async () => {
      const profile =
        (await this.profileRepository.findOne(userId)) ?? (await this.profileRepository.create(userId, input.profile))

      const dietPreference =
        (await this.dietPreferenceRepository.findOne(userId)) ??
        (await this.dietPreferenceRepository.create(userId, input.dietPreference))

      const workoutPreference =
        (await this.workoutPreferenceRepository.findOne(userId)) ??
        (await this.workoutPreferenceRepository.create(userId, input.workoutPreference))

      const bodyMeasurementLog =
        (await this.bodyMeasurementLogRepository.findOneByDate({ userId, date: measurementDate })) ??
        (await this.bodyMeasurementLogRepository.upsert({ userId, date: measurementDate, measurements }))

      const weightLog =
        (await this.weightLogRepository.findLatestByUserId({ userId })) ??
        (await this.weightLogRepository.create({
          userId,
          date: measurementDate,
          weightInKg: input.profile.currentWeightInKg,
        }))

      await this.userRepository.update(userId, { hasCompletedOnboarding: true })

      return {
        profile: ProfilePresenter.toHttp(profile),
        dietPreference: DietPreferencePresenter.toHttp(dietPreference),
        workoutPreference: WorkoutPreferencePresenter.toHttp(workoutPreference),
        bodyMeasurementLog: BodyMeasurementLogPresenter.toHttp({ bodyMeasurementLog }),
        weightLog: WeightLogPresenter.toHttp({ weightLog }),
      }
    })
  }
}
