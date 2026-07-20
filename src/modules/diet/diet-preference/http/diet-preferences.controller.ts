import { Body, Controller, Get, Patch, Post } from "@nestjs/common"
import { ApiCreatedResponse, ApiOkResponse } from "@nestjs/swagger"
import { Throttle } from "@nestjs/throttler"
import { SkipOnboarding } from "src/common/decorators/skip-onboarding.decorator"
import { GetDietPreferenceUseCase } from "src/modules/diet/diet-preference/application/usecases/get-diet-preference.usecase"
import { UpdateDietPreferenceUseCase } from "src/modules/diet/diet-preference/application/usecases/update-diet-preference.usecase"
import { UpdateDietPreferenceRequestDto } from "src/modules/diet/diet-preference/http/dtos/update-diet-preference.dto"
import { CreateDietPreferenceUseCase } from "../application/usecases/create-diet-preference.usecase"
import { CreateDietPreferenceRequestDto, CreateDietPreferenceResponseDto } from "./dtos/create-diet-preferences.dto"
import { GetDietPreferenceResponseDto } from "./dtos/get-diet-preference.dto"

@Controller()
export class DietPreferencesController {
  constructor(
    private readonly createDietPreferenceUseCase: CreateDietPreferenceUseCase,
    private readonly updateDietPreferenceUseCase: UpdateDietPreferenceUseCase,
    private readonly getDietPreferenceUseCase: GetDietPreferenceUseCase,
  ) {}

  @SkipOnboarding()
  @Throttle({ heavy: { ttl: 60000, limit: 5 } })
  @ApiCreatedResponse({ type: CreateDietPreferenceResponseDto })
  @Post("diet-preferences")
  createDietPreference(@Body() createDietPreferenceDto: CreateDietPreferenceRequestDto) {
    return this.createDietPreferenceUseCase.execute(createDietPreferenceDto)
  }

  @ApiOkResponse({ type: GetDietPreferenceResponseDto })
  @Get("me/diet-preference")
  getDietPreference() {
    return this.getDietPreferenceUseCase.execute()
  }

  @Throttle({ heavy: { ttl: 60000, limit: 5 } })
  @Patch("me/diet-preference")
  updateDietsPreference(@Body() updateDietPreferenceDto: UpdateDietPreferenceRequestDto) {
    return this.updateDietPreferenceUseCase.execute(updateDietPreferenceDto)
  }
}
