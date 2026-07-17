import { Injectable } from "@nestjs/common"
import { RequestContextService } from "src/common/services/request-context.service"
import { UpdateProfileRequest, UpdateProfileResponse } from "src/modules/profile/application/types/update-profile.type"
import { ProfileRepository } from "src/modules/profile/domain/repositories/profile.repository"

@Injectable()
export class UpdateProfileUseCase {
  constructor(
    private readonly profileRepository: ProfileRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(data: UpdateProfileRequest): Promise<UpdateProfileResponse> {
    const userId = this.requestContext.getUserId()

    const updatedProfile = await this.profileRepository.update(userId, {
      heightInCm: data.heightInCm,
      targetWeightInKg: data.targetWeightInKg,
      currentWeightInKg: data.currentWeightInKg,
      activityLevel: data.activityLevel,
      biologicalSex: data.biologicalSex,
      birthDate: data.birthDate,
      timezone: data.timezone,
      unitSystem: data.unitSystem,
    })

    return {
      profile: {
        id: updatedProfile.id,
        userId: updatedProfile.userId,
        heightInCm: updatedProfile.heightInCm,
        targetWeightInKg: updatedProfile.targetWeightInKg,
        currentWeightInKg: updatedProfile.currentWeightInKg,
        activityLevel: updatedProfile.activityLevel,
        biologicalSex: updatedProfile.biologicalSex,
        birthDate: updatedProfile.birthDate,
        timezone: updatedProfile.timezone,
        unitSystem: updatedProfile.unitSystem,
        createdAt: updatedProfile.createdAt,
        updatedAt: updatedProfile.updatedAt,
      },
    }
  }
}
