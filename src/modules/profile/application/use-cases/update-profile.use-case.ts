import { Injectable } from "@nestjs/common"
import { UpdateProfileInput, UpdateProfileOutput } from "src/modules/profile/application/types/update-profile.type"
import { ProfileRepository } from "src/modules/profile/domain/repositories/profile.repository"
import { WeightLogRepository } from "src/modules/weight-log/domain/repositories/weight-log.repository"
import { RequestContextService } from "src/shared/context/request-context.service"
import { TransactionRunner } from "src/shared/contracts/transaction.contract"
import { getTodayInTimezone } from "src/shared/utils/get-today-in-timezone.util"
import { ProfilePresenter } from "../../http/presenters/profile.presenter"

@Injectable()
export class UpdateProfileUseCase {
  constructor(
    private readonly profileRepository: ProfileRepository,
    private readonly weightLogRepository: WeightLogRepository,
    private readonly requestContext: RequestContextService,
    private readonly transaction: TransactionRunner,
  ) {}

  async execute(input: UpdateProfileInput): Promise<UpdateProfileOutput> {
    const userId = this.requestContext.getUserId()

    const updatedProfile = await this.transaction.run(async () => {
      const profile = await this.profileRepository.update(userId, {
        heightInCm: input.heightInCm,
        targetWeightInKg: input.targetWeightInKg,
        currentWeightInKg: input.currentWeightInKg,
        goal: input.goal,
        activityLevel: input.activityLevel,
        biologicalSex: input.biologicalSex,
        birthDate: input.birthDate,
        timezone: input.timezone,
        unitSystem: input.unitSystem,
        language: input.language,
        locale: input.locale,
      })

      // O WeightLog é a fonte da verdade do peso: alterar o peso atual registra o peso de hoje.
      if (input.currentWeightInKg !== undefined) {
        await this.weightLogRepository.create({
          userId,
          weightInKg: input.currentWeightInKg,
          date: getTodayInTimezone(profile.timezone),
        })
      }

      return profile
    })

    return {
      profile: ProfilePresenter.toHttp(updatedProfile),
    }
  }
}
