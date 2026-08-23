import { Module } from "@nestjs/common"
import { RequestContextService } from "src/common/services/request-context.service"
import { CompleteOnboardingUseCase } from "src/modules/onboarding/application/use-cases/complete-onboarding.use-case"
import { GetOnboardingStatusUseCase } from "src/modules/onboarding/application/use-cases/get-onboarding-status.use-case"
import { OnboardingController } from "src/modules/onboarding/http/onboarding.controller"
import { ProfileModule } from "src/modules/profile/profile.module"
import { UserModule } from "src/modules/user/user.module"

import { DietModule } from "../diet/diet.module"
import { WorkoutModule } from "../workout/workout.module"
import { OnboardingService } from "./application/services/onboarding.service"

@Module({
  imports: [UserModule, ProfileModule, DietModule, WorkoutModule],
  controllers: [OnboardingController],
  providers: [OnboardingService, GetOnboardingStatusUseCase, CompleteOnboardingUseCase, RequestContextService],
  exports: [OnboardingService],
})
export class OnboardingModule {}
