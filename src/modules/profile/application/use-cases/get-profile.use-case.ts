import { Injectable } from "@nestjs/common"
import { RequestContextService } from "src/shared/context/request-context.service"
import { ProfileRepository } from "../../domain/repositories/profile.repository"
import { ProfilePresenter } from "../../http/presenters/profile.presenter"
import { ProfileNotFoundError } from "../errors/profile-not-found.error"

@Injectable()
export class GetProfileUseCase {
  constructor(
    private readonly profileRepository: ProfileRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute() {
    const userId = this.requestContext.getUserId()

    const profile = await this.profileRepository.findOne(userId)

    if (profile === null) {
      throw new ProfileNotFoundError()
    }

    return {
      profile: ProfilePresenter.toHttp(profile),
    }
  }
}
