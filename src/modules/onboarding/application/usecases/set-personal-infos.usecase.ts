import { ConflictException, Injectable } from "@nestjs/common";
import { RequestContextService } from "src/common/services/request-context.service";
import { ProfileRepository } from "src/modules/profile/domain/repositories/profile.repository";

import { SetPersonalInfosInput, SetPersonalInfosOutput } from "../types/set-personal-infos.type";

@Injectable()
export class SetPersonalInfosUsecase {
  constructor(
    private readonly profileRepository: ProfileRepository,
    private readonly requestContext: RequestContextService
  ) {}

  async execute(input: SetPersonalInfosInput): Promise<SetPersonalInfosOutput> {
    const userId = this.requestContext.getUserId();

    const existingPersonalInfos = await this.profileRepository.findOne(userId);

    if (existingPersonalInfos) {
      throw new ConflictException({
        message: "Informações pessoais já cadastradas.",
        code: "PERSONAL_INFOS_ALREADY_EXIST",
      });
    }

    const personalInfos = await this.profileRepository.create(userId, input);

    return {
      personalInfos: {
        id: personalInfos.id,
        weightInKg: personalInfos.weightInKg,
        targetWeightInKg: personalInfos.targetWeightInKg,
        heightInCm: personalInfos.heightInCm,
        biologicalSex: personalInfos.biologicalSex,
        timezone: personalInfos.timezone,
        fitnessLevel: personalInfos.fitnessLevel,
        birthDate: personalInfos.birthDate,
      },
    };
  }
}
