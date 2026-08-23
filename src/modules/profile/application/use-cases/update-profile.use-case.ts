import { Injectable } from "@nestjs/common"
import { RequestContextService } from "src/common/services/request-context.service"
import { UpdateProfileInput, UpdateProfileOutput } from "src/modules/profile/application/types/update-profile.type"
import { ProfileRepository } from "src/modules/profile/domain/repositories/profile.repository"
import { ProfilePresenter } from "../../http/presenters/profile.presenter"

@Injectable()
export class UpdateProfileUseCase {
  constructor(
    private readonly profileRepository: ProfileRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(input: UpdateProfileInput): Promise<UpdateProfileOutput> {
    const userId = this.requestContext.getUserId()

    const updatedProfile = await this.profileRepository.update(userId, {
      heightInCm: input.heightInCm,
      targetWeightInKg: input.targetWeightInKg,
      currentWeightInKg: input.currentWeightInKg,
      activityLevel: input.activityLevel,
      biologicalSex: input.biologicalSex,
      birthDate: input.birthDate,
      timezone: input.timezone,
      unitSystem: input.unitSystem,
      language: input.language,
      locale: input.locale,
    })

    return {
      profile: ProfilePresenter.toHttp(updatedProfile),
    }
  }
}
