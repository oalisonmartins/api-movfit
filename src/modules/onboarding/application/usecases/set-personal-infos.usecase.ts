import { ConflictException, Injectable } from '@nestjs/common'
import { RequestContextService } from 'src/common/services/request-context.service'
import { ProfileRepository } from 'src/modules/profile/domain/repositories/profile.repository'

import { SetPersonalInfosRequest, SetPersonalInfosResponse } from '../types/set-personal-infos.type'

@Injectable()
export class SetPersonalInfosUsecase {
  constructor(
    private readonly profileRepository: ProfileRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(input: SetPersonalInfosRequest): Promise<SetPersonalInfosResponse> {
    const userId = this.requestContext.getUserId()

    const existingProfile = await this.profileRepository.findOne(userId)

    if (existingProfile) {
      throw new ConflictException({
        message: 'Você já tem informações pessoais definidas.',
        code: 'PERSONAL_INFOS_ALREADY_DEFINED',
      })
    }

    const profile = await this.profileRepository.create(userId, input)

    return {
      personalInfos: {
        id: profile.id,
        weightInKg: profile.weightInKg,
        targetWeightInKg: profile.targetWeightInKg,
        heightInCm: profile.heightInCm,
        biologicalSex: profile.biologicalSex,
        timezone: profile.timezone,
        fitnessLevel: profile.fitnessLevel,
        birthDate: profile.birthDate,
      },
    }
  }
}
