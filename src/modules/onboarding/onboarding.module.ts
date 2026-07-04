import { Module } from '@nestjs/common'
import { RequestContextService } from 'src/common/services/request-context.service'
import { DietPreferencesModule } from 'src/modules/diet/preferences/diet-preferences.module'
import { OnboardingController } from 'src/modules/onboarding/controllers/onboarding.controller'
import { CompleteOnboardingUseCase } from 'src/modules/onboarding/use-cases/complete-onboarding.use-case'
import { GetOnboardingStatusUseCase } from 'src/modules/onboarding/use-cases/get-onboarding-status.use-case'
import { SetDietPreferencesUseCase } from 'src/modules/onboarding/use-cases/set-diet-preferences.use-case'
import { SetPersonalInfosUseCase } from 'src/modules/onboarding/use-cases/set-personal-infos.use-case'
import { SetWorkoutPreferencesUseCase } from 'src/modules/onboarding/use-cases/set-workout-preferences.use-case'
import { ProfilesModule } from 'src/modules/profiles/profiles.module'
import { UsersModule } from 'src/modules/users/users.module'
import { WorkoutPreferenceModule } from 'src/modules/workout/preference/workout-preference.module'

@Module({
  imports: [UsersModule, ProfilesModule, DietPreferencesModule, WorkoutPreferenceModule],
  controllers: [OnboardingController],
  providers: [
    GetOnboardingStatusUseCase,
    CompleteOnboardingUseCase,
    SetPersonalInfosUseCase,
    SetDietPreferencesUseCase,
    SetWorkoutPreferencesUseCase,
    RequestContextService,
  ],
})
export class OnboardingModule {}
