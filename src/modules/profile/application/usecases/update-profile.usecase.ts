import { Injectable } from "@nestjs/common";
import { RequestContextService } from "src/common/services/request-context.service";
import { ProfileRepository } from "src/modules/profile/domain/repositories/profile.repository";
import { UpdateProfileInput, UpdateProfileOutput } from "src/modules/profile/application/types/update-profile.type";

@Injectable()
export class UpdateProfileUsecase {
  constructor(
    private readonly profileRepository: ProfileRepository,
    private readonly requestContext: RequestContextService
  ) {}

  async execute(input: UpdateProfileInput): Promise<UpdateProfileOutput> {
    const userId = this.requestContext.getUserId();

    const updatedProfile = await this.profileRepository.update(userId, input);

    return {
      profile: {
        id: updatedProfile.id,
        heightInCm: updatedProfile.heightInCm,
        targetWeightInKg: updatedProfile.targetWeightInKg,
        weightInKg: updatedProfile.weightInKg,
        fitnessLeveL: updatedProfile.fitnessLevel,
      },
    };
  }
}
