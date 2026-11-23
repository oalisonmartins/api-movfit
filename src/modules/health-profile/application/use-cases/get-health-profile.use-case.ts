import { Injectable } from "@nestjs/common"
import { RequestContextService } from "src/shared/context/request-context.service"
import type { HealthProfile } from "../../domain/entities/health-profile.entity"
import { HealthProfileRepository } from "../../domain/repositories/health-profile.repository"
import { HealthProfileNotFoundError } from "../errors/health-profile-not-found.error"

@Injectable()
export class GetHealthProfileUseCase {
  constructor(
    private readonly healthProfileRepository: HealthProfileRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(): Promise<HealthProfile> {
    const healthProfile = await this.healthProfileRepository.findOne(this.requestContext.getUserId())

    if (healthProfile === null) {
      throw new HealthProfileNotFoundError()
    }

    return healthProfile
  }
}
