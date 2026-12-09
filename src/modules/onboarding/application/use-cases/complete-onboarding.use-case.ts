import { Injectable } from "@nestjs/common"
import { UserNotFoundError } from "src/application/errors/user-not-found.error"
import { toMetricBodyMeasurements } from "src/modules/body-measurement/application/utils/to-metric-body-measurements.util"
import { assertMeasurementValuesWithinRange } from "src/modules/body-measurement/application/validators/assert-measurement-values-within-range.validator"
import { assertUniqueMeasurementSites } from "src/modules/body-measurement/application/validators/assert-unique-measurement-sites.validator"
import { toMetricProfile } from "src/modules/profile/application/utils/to-metric-profile.util"
import { assertValidBirthDate } from "src/modules/profile/application/validators/assert-valid-birth-date.validator"
import { assertValidHeight } from "src/modules/profile/application/validators/assert-valid-height.validator"
import { assertValidTargetDate } from "src/modules/profile/application/validators/assert-valid-target-date.validator"
import { assertValidWeight } from "src/modules/profile/application/validators/assert-valid-weight.validator"
import { UserRepository } from "src/modules/user/domain/repositories/user.repository"
import { resolveAvailableWeekDays } from "src/modules/workout/workout-preference/application/utils/resolve-available-week-days.util"
import { RequestContextService } from "src/shared/context/request-context.service"
import { getTodayInTimezone } from "src/shared/utils/get-today-in-timezone.util"
import { OnboardingAlreadyCompletedError } from "../errors/onboarding-already-completed.error"
import { CompleteOnboardingInput } from "../types/complete-onboarding-setup.type"

@Injectable()
export class CompleteOnboardingUseCase {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute({
    profile,
    dietPreference,
    workoutPreference,
    measurements = [],
  }: CompleteOnboardingInput): Promise<void> {
    const userId = this.requestContext.getUserId()

    const user = await this.userRepository.findOneById(userId)

    if (user === null) {
      throw new UserNotFoundError()
    }

    if (user.hasCompletedOnboarding) {
      throw new OnboardingAlreadyCompletedError()
    }

    const today = getTodayInTimezone(profile.timezone)

    assertValidWeight({ weight: profile.currentWeight, unitSystem: profile.unitSystem })
    assertValidWeight({ weight: profile.targetWeight, unitSystem: profile.unitSystem })
    assertValidHeight({ height: profile.height, unitSystem: profile.unitSystem })
    assertValidBirthDate({ birthDate: profile.birthDate, today })
    assertValidTargetDate({ targetDate: profile.targetDate, today })

    const metricMeasurements = toMetricBodyMeasurements(measurements, profile.unitSystem)

    const availableWeekDays = resolveAvailableWeekDays({
      availableWeekDays: workoutPreference.availableWeekDays,
      availableDaysPerWeek: workoutPreference.availableDaysPerWeek,
    })
    assertUniqueMeasurementSites(metricMeasurements)
    assertMeasurementValuesWithinRange(metricMeasurements)

    await this.userRepository.completeOnboarding({
      userId,
      date: getTodayInTimezone(profile.timezone),
      profile: toMetricProfile(profile),
      dietPreference,
      workoutPreference: {
        experienceLevel: workoutPreference.experienceLevel,
        sessionsDuration: workoutPreference.sessionsDuration,
        availableDaysPerWeek: availableWeekDays.length,
        availableWeekDays,
        availableTimePerDayInSeconds: workoutPreference.availableTimePerDayInSeconds,
        emphasizedMuscles: workoutPreference.emphasizedMuscles,
        trainingStyle: workoutPreference.trainingStyle,
        weeklyCardioMinutes: workoutPreference.weeklyCardioMinutes,
      },
      measurements: metricMeasurements,
    })
  }
}
