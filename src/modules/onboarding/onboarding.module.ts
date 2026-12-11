import { Module } from "@nestjs/common"
import { DatabaseModule } from "src/infra/database/database.module"
import { CompleteOnboardingUseCase } from "src/modules/onboarding/application/use-cases/complete-onboarding.use-case"
import { GetOnboardingStatusUseCase } from "src/modules/onboarding/application/use-cases/get-onboarding-status.use-case"
import { ProfileModule } from "src/modules/profile/profile.module"
import { UserModule } from "src/modules/user/user.module"
import { RequestContextService } from "src/shared/context/request-context.service"

import { BodyMeasurementModule } from "../body-measurement/body-measurement.module"
import { DietModule } from "../diet/diet.module"
import { WeightLogModule } from "../weight-log/weight-log.module"
import { WorkoutModule } from "../workout/workout.module"
import { OnboardingService } from "./application/services/onboarding.service"
import { CompleteOnboardingController } from "./http/controllers/complete-onboarding.controller"
import { GetOnboardingStatusController } from "./http/controllers/get-onboarding-status.controller"

@Module({
  imports: [
    DatabaseModule,
    UserModule,
    ProfileModule,
    DietModule,
    WorkoutModule,
    BodyMeasurementModule,
    WeightLogModule,
  ],
  controllers: [GetOnboardingStatusController, CompleteOnboardingController],
  providers: [OnboardingService, GetOnboardingStatusUseCase, CompleteOnboardingUseCase, RequestContextService],
  exports: [OnboardingService],
})
export class OnboardingModule {}
