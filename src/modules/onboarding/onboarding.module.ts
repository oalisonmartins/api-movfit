import { Module } from "@nestjs/common";
import { RequestContextService } from "src/common/services/request-context.service";
import { CompleteOnboardingUsecase } from "src/modules/onboarding/application/usecases/complete-onboarding.usecase";
import { GetOnboardingStatusUsecase } from "src/modules/onboarding/application/usecases/get-onboarding-status.usecase";
import { SetDietPreferencesUsecase } from "src/modules/onboarding/application/usecases/set-diet-preferences.usecase";
import { SetPersonalInfosUsecase } from "src/modules/onboarding/application/usecases/set-personal-infos.usecase";
import { SetWorkoutPreferencesUsecase } from "src/modules/onboarding/application/usecases/set-workout-preferences.usecase";
import { OnboardingController } from "src/modules/onboarding/http/onboarding.controller";
import { ProfileModule } from "src/modules/profile/profile.module";
import { UserModule } from "src/modules/user/user.module";
import { WorkoutPreferenceModule } from "src/modules/workout/preference/workout-preference.module";

import { DietModule } from "../diet/diet.module";
import { OnboardingService } from "./application/services/onboarding.service";

@Module({
  imports: [UserModule, ProfileModule, DietModule, WorkoutPreferenceModule],
  controllers: [OnboardingController],
  providers: [
    OnboardingService,
    GetOnboardingStatusUsecase,
    CompleteOnboardingUsecase,
    SetPersonalInfosUsecase,
    SetDietPreferencesUsecase,
    SetWorkoutPreferencesUsecase,
    RequestContextService,
  ],
  exports: [OnboardingService],
})
export class OnboardingModule {}
