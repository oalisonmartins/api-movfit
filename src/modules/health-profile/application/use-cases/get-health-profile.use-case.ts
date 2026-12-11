import { Injectable } from "@nestjs/common"
import { RequestContextService } from "src/shared/context/request-context.service"
import { HealthProfileRepository } from "../../domain/repositories/health-profile.repository"
import { HealthProfileNotFoundError } from "../errors/health-profile-not-found.error"
import { GetHealthProfileOutput } from "../types/get-health-profile.type"

@Injectable()
export class GetHealthProfileUseCase {
  constructor(
    private readonly healthProfileRepository: HealthProfileRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(): Promise<GetHealthProfileOutput> {
    const userId = this.requestContext.getUserId()
    const unitSystem = this.requestContext.getUnitSystem()

    const healthProfile = await this.healthProfileRepository.findOne(userId)

    if (healthProfile === null) {
      throw new HealthProfileNotFoundError()
    }

    return { healthProfile, unitSystem }
  }
}
