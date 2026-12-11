import { Injectable } from "@nestjs/common"
import { addWeeks } from "date-fns"
import { RequestContextService } from "src/shared/context/request-context.service"
import { getTodayInTimezone } from "src/shared/utils/get-today-in-timezone.util"
import { toMilliliters } from "src/shared/utils/to-milliliters.util"
import {
  MAX_FLUID_RESTRICTION_IN_ML,
  MAX_WEEKS_UNTIL_DUE_DATE,
  MIN_FLUID_RESTRICTION_IN_ML,
} from "../../domain/constants/health-profile.constant"
import { HealthProfileRepository } from "../../domain/repositories/health-profile.repository"
import { FluidRestrictionOutOfRangeError } from "../errors/fluid-restriction-out-of-range.error"
import { HealthDataConsentRequiredError } from "../errors/health-data-consent-required.error"
import { InvalidPregnancyDueDateError } from "../errors/invalid-pregnancy-due-date.error"
import type { UpsertHealthProfileInput, UpsertHealthProfileOutput } from "../types/upsert-health-profile.type"

@Injectable()
export class UpsertHealthProfileUseCase {
  constructor(
    private readonly healthProfileRepository: HealthProfileRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(input: UpsertHealthProfileInput): Promise<UpsertHealthProfileOutput> {
    if (!input.hasConsented) {
      throw new HealthDataConsentRequiredError()
    }

    const userId = this.requestContext.getUserId()
    const unitSystem = this.requestContext.getUnitSystem()
    const timezone = this.requestContext.getTimezone()

    const today = getTodayInTimezone(timezone)

    const pregnancyDueDate = input.reproductiveStatus === "PREGNANT" ? (input.pregnancyDueDate ?? null) : null

    if (input.reproductiveStatus === "PREGNANT") {
      const isValidDueDate =
        pregnancyDueDate !== null &&
        pregnancyDueDate.getTime() >= today.getTime() &&
        pregnancyDueDate.getTime() <= addWeeks(today, MAX_WEEKS_UNTIL_DUE_DATE).getTime()

      if (!isValidDueDate) {
        throw new InvalidPregnancyDueDateError()
      }
    }

    const fluidRestrictionInMl =
      input.fluidRestriction === undefined || input.fluidRestriction === null
        ? null
        : Math.round(toMilliliters(input.fluidRestriction, unitSystem))

    if (
      fluidRestrictionInMl !== null &&
      (fluidRestrictionInMl < MIN_FLUID_RESTRICTION_IN_ML || fluidRestrictionInMl > MAX_FLUID_RESTRICTION_IN_ML)
    ) {
      throw new FluidRestrictionOutOfRangeError()
    }

    const existentHealthProfile = await this.healthProfileRepository.findOne(userId)

    const healthProfile = await this.healthProfileRepository.upsert({
      userId,
      reproductiveStatus: input.reproductiveStatus,
      pregnancyDueDate,
      hasDiabetes: input.hasDiabetes,
      hasKidneyDisease: input.hasKidneyDisease,
      fluidRestrictionInMl,
      consentedAt: existentHealthProfile?.consentedAt ?? new Date(),
    })

    return { healthProfile, unitSystem }
  }
}
