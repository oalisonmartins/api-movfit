import { Injectable } from "@nestjs/common"
import { RequestContextService } from "src/shared/context/request-context.service"
import { ProfileRepository } from "../../domain/repositories/profile.repository"
import { ProfilePresenter } from "../../http/presenters/profile.presenter"
import { ProfileAlreadyExistsError } from "../errors/profile-already-exists.error"
import { CreateProfileInput, CreateProfileOutput } from "../types/create-profile.type"
import { toMetricProfile } from "../utils/to-metric-profile.util"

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

    const createdProfile = await this.profileRepository.create(userId, toMetricProfile(input))

    return {
      profile: ProfilePresenter.toHttp(createdProfile),
    }
  }
}
