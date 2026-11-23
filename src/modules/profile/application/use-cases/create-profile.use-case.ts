import { Injectable } from "@nestjs/common"
import { RequestContextService } from "src/shared/context/request-context.service"
import { getTodayInTimezone } from "src/shared/utils/get-today-in-timezone.util"
import { ProfileRepository } from "../../domain/repositories/profile.repository"
import { ProfilePresenter } from "../../http/presenters/profile.presenter"
import { ProfileAlreadyExistsError } from "../errors/profile-already-exists.error"
import { CreateProfileInput, CreateProfileOutput } from "../types/create-profile.type"
import { toMetricProfile } from "../utils/to-metric-profile.util"
import { assertValidTargetDate } from "../validators/assert-valid-target-date.validator"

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

    assertValidTargetDate({ targetDate: input.targetDate, today: getTodayInTimezone(input.timezone) })

    const createdProfile = await this.profileRepository.create(userId, toMetricProfile(input))

    return {
      profile: ProfilePresenter.toHttp(createdProfile),
    }
  }
}
