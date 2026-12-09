import { Injectable } from "@nestjs/common"
import { UpdateProfileInput, UpdateProfileOutput } from "src/modules/profile/application/types/update-profile.type"
import { ProfileRepository } from "src/modules/profile/domain/repositories/profile.repository"
import { RequestContextService } from "src/shared/context/request-context.service"
import { getTodayInTimezone } from "src/shared/utils/get-today-in-timezone.util"
import { toCentimeters } from "src/shared/utils/to-centimeters.util"
import { toKilograms } from "src/shared/utils/to-kilograms.util"
import { ProfilePresenter } from "../../http/presenters/profile.presenter"
import { assertValidBirthDate } from "../validators/assert-valid-birth-date.validator"
import { assertValidHeight } from "../validators/assert-valid-height.validator"
import { assertValidTargetDate } from "../validators/assert-valid-target-date.validator"
import { assertValidWeight } from "../validators/assert-valid-weight.validator"

@Injectable()
export class UpdateProfileUseCase {
  constructor(
    private readonly profileRepository: ProfileRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(input: UpdateProfileInput): Promise<UpdateProfileOutput> {
    const userId = this.requestContext.getUserId()
    const unitSystem = input.unitSystem ?? this.requestContext.getUnitSystem()
    const currentWeightInKg =
      input.currentWeight === undefined ? undefined : toKilograms(input.currentWeight, unitSystem)

    const today = getTodayInTimezone(input.timezone ?? this.requestContext.getTimezone())

    assertValidWeight({ weight: input.currentWeight, unitSystem })
    assertValidWeight({ weight: input.targetWeight, unitSystem })
    assertValidHeight({ height: input.height, unitSystem })
    assertValidBirthDate({ birthDate: input.birthDate, today })

    if (input.targetDate) {
      assertValidTargetDate({ targetDate: input.targetDate, today })
    }

    const updatedProfile = await this.profileRepository.update(userId, {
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

    return {
      profile: ProfilePresenter.toHttp(updatedProfile),
    }
  }
}
