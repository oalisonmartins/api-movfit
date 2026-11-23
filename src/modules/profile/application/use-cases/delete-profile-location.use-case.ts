import { Injectable } from "@nestjs/common"
import { RequestContextService } from "src/shared/context/request-context.service"
import { ProfileRepository } from "../../domain/repositories/profile.repository"
import { ProfileNotFoundError } from "../errors/profile-not-found.error"

/** Apaga a localização (permissão revogada no aparelho); a meta de água deixa de considerar o clima. */
@Injectable()
export class DeleteProfileLocationUseCase {
  constructor(
    private readonly profileRepository: ProfileRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(): Promise<void> {
    const userId = this.requestContext.getUserId()

    const profile = await this.profileRepository.findOne(userId)

    if (profile === null) {
      throw new ProfileNotFoundError()
    }

    await this.profileRepository.updateLocation({ userId, location: null })
  }
}
