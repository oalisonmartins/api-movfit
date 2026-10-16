import { Injectable } from "@nestjs/common"
import { IncompleteAccountError } from "src/application/errors/incomplete-account.error"
import { UserNotFoundError } from "src/application/errors/user-not-found.error"
import { ProfileRepository } from "src/modules/profile/domain/repositories/profile.repository"
import { GetMeResponse } from "src/modules/user/application/types/get-me.type"
import { UserRepository } from "src/modules/user/domain/repositories/user.repository"
import { GetMePresenter } from "src/modules/user/http/presenters/get-me.presenter"
import { RequestContextService } from "src/shared/context/request-context.service"

@Injectable()
export class GetMeUseCase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly userRepository: UserRepository,
    private readonly profileRepository: ProfileRepository,
  ) {}

  async execute(): Promise<GetMeResponse> {
    const userId = this.requestContext.getUserId()

    const user = await this.userRepository.findOneById(userId)

    if (!user) {
      throw new UserNotFoundError()
    }

    const profile = await this.profileRepository.findOne(user.id)

    if (profile === null) {
      throw new IncompleteAccountError()
    }

    return {
      user: GetMePresenter.toHttp({ user, profile }),
    }
  }
}
