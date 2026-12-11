import { Injectable } from "@nestjs/common"
import { RequestContextService } from "src/shared/context/request-context.service"
import { ProfileRepository } from "../../domain/repositories/profile.repository"
import { ProfileNotFoundError } from "../errors/profile-not-found.error"
import { GetProfileOutput } from "../types/get-profile.type"

@Injectable()
export class GetProfileUseCase {
  constructor(
    private readonly profileRepository: ProfileRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(): Promise<GetProfileOutput> {
    const userId = this.requestContext.getUserId()

    const profile = await this.profileRepository.findOne(userId)

    if (profile === null) {
      throw new ProfileNotFoundError()
    }

    return { profile }
  }
}
