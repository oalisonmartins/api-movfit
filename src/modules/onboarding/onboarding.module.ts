import { Module } from "@nestjs/common"
import { DatabaseModule } from "src/infra/database/database.module"
import { CompleteOnboardingUseCase } from "src/modules/onboarding/application/use-cases/complete-onboarding.use-case"
import { CompleteOnboardingSetupUseCase } from "src/modules/onboarding/application/use-cases/complete-onboarding-setup.use-case"
import { GetOnboardingStatusUseCase } from "src/modules/onboarding/application/use-cases/get-onboarding-status.use-case"
import { OnboardingController } from "src/modules/onboarding/http/onboarding.controller"
import { ProfileModule } from "src/modules/profile/profile.module"
import { UserModule } from "src/modules/user/user.module"
import { RequestContextService } from "src/shared/context/request-context.service"

import { BodyMeasurementModule } from "../body-measurement/body-measurement.module"
import { DietModule } from "../diet/diet.module"
import { WeightLogModule } from "../weight-log/weight-log.module"
import { WorkoutModule } from "../workout/workout.module"
import { OnboardingService } from "./application/services/onboarding.service"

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
  controllers: [OnboardingController],
  providers: [
    OnboardingService,
    GetOnboardingStatusUseCase,
    CompleteOnboardingUseCase,
    CompleteOnboardingSetupUseCase,
    RequestContextService,
  ],
  exports: [OnboardingService],
})
export class OnboardingModule {}
