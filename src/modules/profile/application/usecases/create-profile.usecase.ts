import { ConflictException, Injectable } from "@nestjs/common"
import { RequestContextService } from "src/common/services/request-context.service"
import { ProfileRepository } from "../../domain/repositories/profile.repository"
import { CreateProfileRequest, CreateProfileResponse } from "../types/create-profile.type"

@Injectable()
export class CreateProfileUseCase {
  constructor(
    private readonly profileRepository: ProfileRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(data: CreateProfileRequest): Promise<CreateProfileResponse> {
    const userId = this.requestContext.getUserId()

    const existentProfile = await this.profileRepository.findOne(userId)

    if (existentProfile) {
      throw new ConflictException({
        message: "Você já tem informações pessoais definidas.",
        code: "PERSONAL_INFOS_ALREADY_DEFINED",
      })
    }

    const createdProfile = await this.profileRepository.create(userId, {
      activityLevel: data.activityLevel,
      biologicalSex: data.biologicalSex,
      birthDate: data.birthDate,
      currentWeightInKg: data.currentWeightInKg,
      heightInCm: data.heightInCm,
      timezone: data.timezone,
      unitSystem: data.unitSystem,
      targetWeightInKg: data.targetWeightInKg,
    })

    return {
      profile: {
        id: createdProfile.id,
        userId: createdProfile.userId,
        currentWeightInKg: createdProfile.currentWeightInKg,
        targetWeightInKg: createdProfile.targetWeightInKg,
        heightInCm: createdProfile.heightInCm,
        biologicalSex: createdProfile.biologicalSex,
        timezone: createdProfile.timezone,
        unitSystem: createdProfile.unitSystem,
        activityLevel: createdProfile.activityLevel,
        birthDate: createdProfile.birthDate,
        createdAt: createdProfile.createdAt,
        updatedAt: createdProfile.updatedAt,
      },
    }
  }
}
