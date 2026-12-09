import { Injectable } from "@nestjs/common"
import { RequestContextService } from "src/shared/context/request-context.service"
import { Profile } from "../../domain/entities/profile.entity"
import { ProfileRepository } from "../../domain/repositories/profile.repository"
import { ProfileNotFoundError } from "../errors/profile-not-found.error"

@Injectable()
export class GetProfileUseCase {
  constructor(
    private readonly profileRepository: ProfileRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(): Promise<{ profile: Profile }> {
    const userId = this.requestContext.getUserId()

    const profile = await this.profileRepository.findOne(userId)

    if (profile === null) {
      throw new ProfileNotFoundError()
    }

    return {
      profile: profile,
    }
  }
}
