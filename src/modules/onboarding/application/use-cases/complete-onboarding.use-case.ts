import { Injectable } from "@nestjs/common"
import { UserNotFoundError } from "src/application/errors/user-not-found.error"
import { toMetricBodyMeasurements } from "src/modules/body-measurement/application/utils/to-metric-body-measurements.util"
import { assertMeasurementValuesWithinRange } from "src/modules/body-measurement/application/validators/assert-measurement-values-within-range.validator"
import { assertUniqueMeasurementSites } from "src/modules/body-measurement/application/validators/assert-unique-measurement-sites.validator"
import { toMetricProfile } from "src/modules/profile/application/utils/to-metric-profile.util"
import { UserRepository } from "src/modules/user/domain/repositories/user.repository"
import { assertValidAvailableDaysPerWeek } from "src/modules/workout/workout-preference/application/validators/assert-valid-available-days-per-week.validator"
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

    // As medidas seguem o sistema de medidas escolhido no próprio perfil enviado.
    const metricMeasurements = toMetricBodyMeasurements(measurements, profile.unitSystem)

    assertValidAvailableDaysPerWeek(workoutPreference.availableDaysPerWeek)
    assertUniqueMeasurementSites(metricMeasurements)
    assertMeasurementValuesWithinRange(metricMeasurements)

    await this.userRepository.completeOnboarding({
      userId,
      date: getTodayInTimezone(profile.timezone),
      profile: toMetricProfile(profile),
      dietPreference,
      workoutPreference,
      measurements: metricMeasurements,
    })
  }
}
