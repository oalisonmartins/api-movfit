import { Injectable } from "@nestjs/common"
import { UpdateProfileInput, UpdateProfileOutput } from "src/modules/profile/application/types/update-profile.type"
import { ProfileRepository } from "src/modules/profile/domain/repositories/profile.repository"
import { WeightLogRepository } from "src/modules/weight-log/domain/repositories/weight-log.repository"
import { RequestContextService } from "src/shared/context/request-context.service"
import { TransactionRunner } from "src/shared/contracts/transaction.contract"
import { getTodayInTimezone } from "src/shared/utils/get-today-in-timezone.util"
import { toCentimeters } from "src/shared/utils/to-centimeters.util"
import { toKilograms } from "src/shared/utils/to-kilograms.util"
import { ProfilePresenter } from "../../http/presenters/profile.presenter"
import { assertValidTargetDate } from "../validators/assert-valid-target-date.validator"

@Injectable()
export class UpdateProfileUseCase {
  constructor(
    private readonly profileRepository: ProfileRepository,
    private readonly weightLogRepository: WeightLogRepository,
    private readonly requestContext: RequestContextService,
    private readonly transaction: TransactionRunner,
  ) {}

  async execute(input: UpdateProfileInput): Promise<UpdateProfileOutput> {
    const userId = this.requestContext.getUserId()
    const unitSystem = input.unitSystem ?? this.requestContext.getUnitSystem()
    const currentWeightInKg =
      input.currentWeight === undefined ? undefined : toKilograms(input.currentWeight, unitSystem)

    if (input.targetDate) {
      assertValidTargetDate({
        targetDate: input.targetDate,
        today: getTodayInTimezone(input.timezone ?? this.requestContext.getTimezone()),
      })
    }

    const updatedProfile = await this.transaction.run(async () => {
      const profile = await this.profileRepository.update(userId, {
        heightInCm: input.height === undefined ? undefined : Math.round(toCentimeters(input.height, unitSystem)),
        targetWeightInKg: input.targetWeight === undefined ? undefined : toKilograms(input.targetWeight, unitSystem),
        currentWeightInKg,
        goal: input.goal,
        activityLevel: input.activityLevel,
        biologicalSex: input.biologicalSex,
        birthDate: input.birthDate,
        timezone: input.timezone,
        unitSystem: input.unitSystem,
        language: input.language,
        locale: input.locale,
        bodyFatPercentage: input.bodyFatPercentage,
        sweatLevel: input.sweatLevel,
        weightChangePace: input.weightChangePace,
        targetDate: input.targetDate,
      })

      if (currentWeightInKg !== undefined) {
        await this.weightLogRepository.create({
          userId,
          weightInKg: currentWeightInKg,
          date: getTodayInTimezone(profile.timezone),
        })
      }

      return profile
    })

    return {
      profile: ProfilePresenter.toHttp(updatedProfile),
    }
  }
}
