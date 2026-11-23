import { Injectable } from "@nestjs/common"
import { RequestContextService } from "src/shared/context/request-context.service"
import { roundToDecimals } from "src/shared/utils/round-to-decimals.util"
import { LOCATION_DECIMALS } from "../../domain/constants/location-precision.constant"
import { ProfileRepository } from "../../domain/repositories/profile.repository"
import { ProfileNotFoundError } from "../errors/profile-not-found.error"
import type { UpdateProfileLocationUseCaseInput } from "../types/update-profile-location.type"

/** Guarda só a localização aproximada (arredondada), usada para buscar o clima da região. */
@Injectable()
export class UpdateProfileLocationUseCase {
  constructor(
    private readonly profileRepository: ProfileRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(input: UpdateProfileLocationUseCaseInput): Promise<void> {
    const userId = this.requestContext.getUserId()

    const profile = await this.profileRepository.findOne(userId)

    if (profile === null) {
      throw new ProfileNotFoundError()
    }

    await this.profileRepository.updateLocation({
      userId,
      location: {
        approximateLatitude: roundToDecimals({ value: input.latitude, decimals: LOCATION_DECIMALS }),
        approximateLongitude: roundToDecimals({ value: input.longitude, decimals: LOCATION_DECIMALS }),
        updatedAt: new Date(),
      },
    })
  }
}
