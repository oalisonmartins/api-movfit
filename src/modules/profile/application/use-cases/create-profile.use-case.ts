import { ConflictException, Injectable } from "@nestjs/common"
import { RequestContextService } from "src/common/services/request-context.service"
import { ProfileRepository } from "../../domain/repositories/profile.repository"
import { ProfilePresenter } from "../../http/presenters/profile.presenter"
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
      throw new ConflictException({
        message: "Você já tem um perfil criado.",
        code: "PROFILE_ALREADY_CREATED",
      })
    }

    const createdProfile = await this.profileRepository.create(userId, {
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
