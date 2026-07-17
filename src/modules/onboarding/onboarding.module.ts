import { Module } from "@nestjs/common"
import { RequestContextService } from "src/common/services/request-context.service"
import { CompleteOnboardingUseCase } from "src/modules/onboarding/application/usecases/complete-onboarding.usecase"
import { GetOnboardingStatusUseCase } from "src/modules/onboarding/application/usecases/get-onboarding-status.usecase"
import { SetDietPreferencesUseCase } from "src/modules/onboarding/application/usecases/set-diet-preferences.usecase"
import { SetPersonalInfosUseCase } from "src/modules/onboarding/application/usecases/set-personal-infos.usecase"
import { SetWorkoutPreferencesUseCase } from "src/modules/onboarding/application/usecases/set-workout-preferences.usecase"
import { OnboardingController } from "src/modules/onboarding/http/onboarding.controller"
import { ProfileModule } from "src/modules/profile/profile.module"
import { UserModule } from "src/modules/user/user.module"

import { DietModule } from "../diet/diet.module"
import { WorkoutModule } from "../workout/workout.module"
import { OnboardingService } from "./application/services/onboarding.service"

@Module({
  imports: [UserModule, ProfileModule, DietModule, WorkoutModule],
  controllers: [OnboardingController],
  providers: [
    OnboardingService,
    GetOnboardingStatusUseCase,
    CompleteOnboardingUseCase,
    SetPersonalInfosUseCase,
    SetDietPreferencesUseCase,
    SetWorkoutPreferencesUseCase,
    RequestContextService,
  ],
  exports: [OnboardingService],
})
export class OnboardingModule {}
