import { Injectable } from "@nestjs/common"
import { RequestContextService } from "src/shared/context/request-context.service"
import { getTodayInTimezone } from "src/shared/utils/get-today-in-timezone.util"
import { ProfileRepository } from "../../domain/repositories/profile.repository"
import { ProfilePresenter } from "../../http/presenters/profile.presenter"
import { ProfileAlreadyExistsError } from "../errors/profile-already-exists.error"
import { CreateProfileInput, CreateProfileOutput } from "../types/create-profile.type"
import { toMetricProfile } from "../utils/to-metric-profile.util"
import { assertValidBirthDate } from "../validators/assert-valid-birth-date.validator"
import { assertValidHeight } from "../validators/assert-valid-height.validator"
import { assertValidTargetDate } from "../validators/assert-valid-target-date.validator"
import { assertValidWeight } from "../validators/assert-valid-weight.validator"

@Injectable()
export class CreateProfileUseCase {
  constructor(
    private readonly profileRepository: ProfileRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(input: CreateProfileInput): Promise<CreateProfileOutput> {
    const userId = this.requestContext.getUserId()

    const existentProfile = await this.profileRepository.findOne(userId)

    if (existentProfile) {
      throw new ProfileAlreadyExistsError()
    }

    const today = getTodayInTimezone(input.timezone)

    assertValidWeight({ weight: input.currentWeight, unitSystem: input.unitSystem })
    assertValidWeight({ weight: input.targetWeight, unitSystem: input.unitSystem })
    assertValidHeight({ height: input.height, unitSystem: input.unitSystem })
    assertValidBirthDate({ birthDate: input.birthDate, today })
    assertValidTargetDate({ targetDate: input.targetDate, today })

    const createdProfile = await this.profileRepository.create(userId, toMetricProfile(input))

    return {
      profile: ProfilePresenter.toHttp(createdProfile),
    }
  }
}
