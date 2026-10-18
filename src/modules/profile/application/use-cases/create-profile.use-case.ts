import { Injectable } from "@nestjs/common"
import { RequestContextService } from "src/shared/context/request-context.service"
import { ProfileRepository } from "../../domain/repositories/profile.repository"
import { ProfilePresenter } from "../../http/presenters/profile.presenter"
import { ProfileAlreadyExistsError } from "../errors/profile-already-exists.error"
import { CreateProfileInput, CreateProfileOutput } from "../types/create-profile.type"

@Injectable()
export class CreateProfileUseCase {
  constructor(
    private readonly profileRepository: ProfileRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(input: CreateProfileInput): Promise<CreateProfileOutput> {
    const userId = this.requestContext.getUserId()

    const existentProfile = await this.profileRepository.findOne(userId)

    if (existentProfile) {
      throw new ProfileAlreadyExistsError()
    }

    const createdProfile = await this.profileRepository.create(userId, {
      goal: input.goal,
      activityLevel: input.activityLevel,
      biologicalSex: input.biologicalSex,
      birthDate: input.birthDate,
      currentWeightInKg: input.currentWeightInKg,
      heightInCm: input.heightInCm,
      timezone: input.timezone,
      unitSystem: input.unitSystem,
      targetWeightInKg: input.targetWeightInKg,
      language: input.language,
      locale: input.locale,
    })

    return {
      profile: ProfilePresenter.toHttp(createdProfile),
    }
  }
}
