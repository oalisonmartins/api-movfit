import { ConflictException, Injectable } from "@nestjs/common"
import { RequestContextService } from "src/common/services/request-context.service"
import { ProfileRepository } from "src/modules/profile/domain/repositories/profile.repository"

import { SetPersonalInfosRequest, SetPersonalInfosResponse } from "../types/set-personal-infos.type"

@Injectable()
export class SetPersonalInfosUseCase {
  constructor(
    private readonly profileRepository: ProfileRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(data: SetPersonalInfosRequest): Promise<SetPersonalInfosResponse> {
    const userId = this.requestContext.getUserId()

    const existingProfile = await this.profileRepository.findOne(userId)

    if (existingProfile) {
      throw new ConflictException({
        message: "Você já tem informações pessoais definidas.",
        code: "PERSONAL_INFOS_ALREADY_DEFINED",
      })
    }

    const profile = await this.profileRepository.create(userId, {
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
      personalInfos: {
        id: profile.id,
        currentWeightInKg: profile.currentWeightInKg,
        targetWeightInKg: profile.targetWeightInKg,
        heightInCm: profile.heightInCm,
        biologicalSex: profile.biologicalSex,
        timezone: profile.timezone,
        unitSystem: profile.unitSystem,
        activityLevel: profile.activityLevel,
        birthDate: profile.birthDate,
        createdAt: profile.createdAt,
        updatedAt: profile.updatedAt,
      },
    }
  }
}
