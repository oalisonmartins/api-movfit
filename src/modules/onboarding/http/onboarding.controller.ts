import { Body, Controller, Get, HttpCode, HttpStatus, Patch, Post, UseGuards } from "@nestjs/common";
import { ApiCreatedResponse, ApiNoContentResponse } from "@nestjs/swagger";
import { Throttle } from "@nestjs/throttler";
import { JwtAuthGuard } from "src/common/guards/jwt-auth.guard";
import {
  SetDietPreferencesRequestDto,
  SetDietPreferencesResponseDto,
} from "src/modules/onboarding/http/dtos/set-diet-preferences.dto";
import {
  SetWorkoutPreferencesRequestDto,
  SetWorkoutPreferencesResponseDto,
} from "src/modules/onboarding/http/dtos/set-workout-preferences.dto";
import {
  SetPersonalInfosRequestDto,
  SetPersonalInfosResponseDto,
} from "src/modules/onboarding/http/dtos/set-personal-infos.dto";

import { CompleteOnboardingUsecase } from "../application/usecases/complete-onboarding.usecase";
import { GetOnboardingStatusUsecase } from "../application/usecases/get-onboarding-status.usecase";
import { SetDietPreferencesUsecase } from "../application/usecases/set-diet-preferences.usecase";
import { SetWorkoutPreferencesUsecase } from "../application/usecases/set-workout-preferences.usecase";
import { SetPersonalInfosUsecase } from "../application/usecases/set-personal-infos.usecase";
import { CurrentUser } from "src/common/decorators/current-user.decorator";
import type { AuthUser } from "src/common/types/auth-user.types";

@UseGuards(JwtAuthGuard)
@Controller("onboarding")
export class OnboardingController {
  constructor(
    private readonly getOnboardingStatusUsecase: GetOnboardingStatusUsecase,
    private readonly completeOnboardingUsecase: CompleteOnboardingUsecase,
    private readonly setPersonalInfosUsecase: SetPersonalInfosUsecase,
    private readonly setDietPreferenceUsecase: SetDietPreferencesUsecase,
    private readonly setWorkoutPreferencesUsecase: SetWorkoutPreferencesUsecase
  ) {}

  @Get("status")
  getOnboardingStatus(@CurrentUser() authUser: AuthUser) {
    return this.getOnboardingStatusUsecase.execute(authUser.hasCompletedOnboarding);
  }

  @Throttle({ heavy: { ttl: 60000, limit: 5 } })
  @HttpCode(HttpStatus.CREATED)
  @ApiCreatedResponse({ type: SetPersonalInfosResponseDto })
  @Post("personal-infos")
  setPersonalInfos(@Body() setPersonalInfosDto: SetPersonalInfosRequestDto) {
    return this.setPersonalInfosUsecase.execute(setPersonalInfosDto);
  }

  @Throttle({ heavy: { ttl: 60000, limit: 5 } })
  @HttpCode(HttpStatus.CREATED)
  @ApiCreatedResponse({ type: SetDietPreferencesResponseDto })
  @Post("diet-preferences")
  setDietsPreference(@Body() setDietPreferencesDto: SetDietPreferencesRequestDto) {
    return this.setDietPreferenceUsecase.execute(setDietPreferencesDto);
  }

  @Throttle({ heavy: { ttl: 60000, limit: 5 } })
  @HttpCode(HttpStatus.CREATED)
  @ApiCreatedResponse({ type: SetWorkoutPreferencesResponseDto })
  @Post("workout-preferences")
  setWorkoutPreference(@Body() setWorkoutPreferencesDto: SetWorkoutPreferencesRequestDto) {
    return this.setWorkoutPreferencesUsecase.execute(setWorkoutPreferencesDto);
  }

  @ApiNoContentResponse({})
  @HttpCode(HttpStatus.NO_CONTENT)
  @Patch()
  completeOnboarding() {
    return this.completeOnboardingUsecase.execute();
  }
}
