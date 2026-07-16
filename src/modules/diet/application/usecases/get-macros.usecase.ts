import { BadRequestException, ForbiddenException, Injectable } from "@nestjs/common";
import { calculateAge } from "src/common/helpers/calculate-age.helper";
import { calculateMacros } from "src/common/helpers/calculate-macros.helper";
import { calculateTdee } from "src/common/helpers/calculate-tdee.helper";
import { calculateTmb } from "src/common/helpers/calculate-tmb.helper";
import { RequestContextService } from "src/common/services/request-context.service";
import { ProfileRepository } from "src/modules/profile/domain/repositories/profile.repository";
import { WorkoutPreferenceRepository } from "src/modules/workout/workout-preference/domain/repositories/workout-preference.repository";

import { DietPreferenceRepository } from "../../preference/domain/repositories/diet-preference.repository";

@Injectable()
export class GetMacrosUsecase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly dietPreferenceRepository: DietPreferenceRepository,
    private readonly profileRepository: ProfileRepository,
    private readonly workoutPreferenceRepository: WorkoutPreferenceRepository
  ) {}

  async execute() {
    const userId = this.requestContext.getUserId();

    const [dietPreference, profile, workoutPreference] = await Promise.all([
      this.dietPreferenceRepository.findOne(userId),
      this.profileRepository.findOne(userId),
      this.workoutPreferenceRepository.findOne(userId),
    ]);

    const isCompleteAccount = dietPreference && profile && workoutPreference;

    // TODO: Remover esse usecase
    if (!isCompleteAccount) {
      throw new ForbiddenException({
        message: "Complete sua conta para continuar.",
        code: "INCOMPLETE_ACCOUNT",
      });
    }

    if (dietPreference.generationType !== "MANUAL") {
      throw new BadRequestException({
        message: "Troque para a geração de dietas manual ou gere uma automática.",
        code: "INVALID_GENERATION_TYPE",
      });
    }

    // TODO: Criar MacrosService, Macros (entidade) e reescrever parte de dietas
    const age = calculateAge(profile.birthDate);

    const tmb = calculateTmb({
      age,
      biologicalSex: profile.biologicalSex,
      heightInCm: profile.heightInCm,
      weightInKg: profile.weightInKg,
    });

    const adjustedTdee = calculateTdee({
      tmb,
      dietGoal: dietPreference.goal,
      availableDaysPerWeek: workoutPreference.availableDaysPerWeek,
    });

    const macros = calculateMacros({
      adjustedTdee,
      dietGoal: dietPreference.goal,
    });

    return macros;
  }
}
