import { Body, Controller, Get, Patch, Post } from "@nestjs/common"
import { ApiCreatedResponse, ApiOkResponse } from "@nestjs/swagger"
import { Throttle } from "@nestjs/throttler"
import { SkipOnboarding } from "src/common/decorators/skip-onboarding.decorator"
import { GetDietPreferencesUseCase } from "src/modules/diet/diet-preference/application/usecases/get-diet-preferences.usecase"
import { UpdateDietPreferencesUseCase } from "src/modules/diet/diet-preference/application/usecases/update-diet-preferences.usecase"
import { UpdateDietPreferenceRequestDto } from "src/modules/diet/diet-preference/http/dtos/update-diet-preference.dto"
import { CreateDietPreferencesUseCase } from "../application/usecases/create-diet-preferences.usecase"
import { CreateDietPreferencesRequestDto, CreateDietPreferencesResponseDto } from "./dtos/create-diet-preferences.dto"
import { GetDietPreferenceResponseDto } from "./dtos/get-diet-preference.dto"

@Controller("diets/preferences")
export class DietPreferencesController {
  constructor(
    private readonly createDietPreferencesUseCase: CreateDietPreferencesUseCase,
    private readonly updateDietPreferencesUseCase: UpdateDietPreferencesUseCase,
    private readonly getDietPreferencesUseCase: GetDietPreferencesUseCase,
  ) {}

  @SkipOnboarding()
  @Throttle({ heavy: { ttl: 60000, limit: 5 } })
  @ApiCreatedResponse({ type: CreateDietPreferencesResponseDto })
  @Post()
  createDietPreferences(@Body() createDietPreferencesDto: CreateDietPreferencesRequestDto) {
    return this.createDietPreferencesUseCase.execute(createDietPreferencesDto)
  }

  @Throttle({ heavy: { ttl: 60000, limit: 5 } })
  @Patch()
  updateDietsPreference(@Body() updateDietPreferenceDto: UpdateDietPreferenceRequestDto) {
    return this.updateDietPreferencesUseCase.execute(updateDietPreferenceDto)
  }

  @ApiOkResponse({ type: GetDietPreferenceResponseDto })
  @Get()
  getDietPreference() {
    return this.getDietPreferencesUseCase.execute()
  }
}
