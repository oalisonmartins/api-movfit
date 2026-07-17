import { Body, Controller, Get, HttpCode, HttpStatus, Patch, Post } from "@nestjs/common"
import { ApiCreatedResponse, ApiNoContentResponse } from "@nestjs/swagger"
import { Throttle } from "@nestjs/throttler"
import { SkipOnboarding } from "src/common/decorators/skip-onboarding.decorator"
import {
  SetDietPreferencesRequestDto,
  SetDietPreferencesResponseDto,
} from "src/modules/onboarding/http/dtos/set-diet-preferences.dto"
import {
  SetPersonalInfosRequestDto,
  SetPersonalInfosResponseDto,
} from "src/modules/onboarding/http/dtos/set-personal-infos.dto"
import {
  SetWorkoutPreferencesRequestDto,
  SetWorkoutPreferencesResponseDto,
} from "src/modules/onboarding/http/dtos/set-workout-preferences.dto"

import { CompleteOnboardingUseCase } from "../application/usecases/complete-onboarding.usecase"
import { GetOnboardingStatusUseCase } from "../application/usecases/get-onboarding-status.usecase"
import { SetDietPreferencesUseCase } from "../application/usecases/set-diet-preferences.usecase"
import { SetPersonalInfosUseCase } from "../application/usecases/set-personal-infos.usecase"
import { SetWorkoutPreferencesUseCase } from "../application/usecases/set-workout-preferences.usecase"

@SkipOnboarding()
@Controller("onboarding")
export class OnboardingController {
  constructor(
    private readonly getOnboardingStatusUseCase: GetOnboardingStatusUseCase,
    private readonly completeOnboardingUseCase: CompleteOnboardingUseCase,
    private readonly setPersonalInfosUseCase: SetPersonalInfosUseCase,
    private readonly setDietPreferenceUsecase: SetDietPreferencesUseCase,
    private readonly setWorkoutPreferencesUseCase: SetWorkoutPreferencesUseCase,
  ) {}

  @Get("status")
  getOnboardingStatus() {
    return this.getOnboardingStatusUseCase.execute()
  }

  @Throttle({ heavy: { ttl: 60000, limit: 5 } })
  @HttpCode(HttpStatus.CREATED)
  @ApiCreatedResponse({ type: SetPersonalInfosResponseDto })
  @Post("personal-infos")
  setPersonalInfos(@Body() setPersonalInfosDto: SetPersonalInfosRequestDto) {
    return this.setPersonalInfosUseCase.execute(setPersonalInfosDto)
  }

  @Throttle({ heavy: { ttl: 60000, limit: 5 } })
  @HttpCode(HttpStatus.CREATED)
  @ApiCreatedResponse({ type: SetDietPreferencesResponseDto })
  @Post("diet-preferences")
  setDietsPreference(@Body() setDietPreferencesDto: SetDietPreferencesRequestDto) {
    return this.setDietPreferenceUsecase.execute(setDietPreferencesDto)
  }

  @Throttle({ heavy: { ttl: 60000, limit: 5 } })
  @HttpCode(HttpStatus.CREATED)
  @ApiCreatedResponse({ type: SetWorkoutPreferencesResponseDto })
  @Post("workout-preferences")
  setWorkoutPreference(@Body() setWorkoutPreferencesDto: SetWorkoutPreferencesRequestDto) {
    return this.setWorkoutPreferencesUseCase.execute(setWorkoutPreferencesDto)
  }

  @ApiNoContentResponse({})
  @HttpCode(HttpStatus.NO_CONTENT)
  @Patch()
  completeOnboarding() {
    return this.completeOnboardingUseCase.execute()
  }
}
