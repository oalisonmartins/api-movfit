import { Body, Controller, Get, Patch, Post } from "@nestjs/common"
import { ApiCreatedResponse, ApiOkResponse } from "@nestjs/swagger"
import { Throttle } from "@nestjs/throttler"
import { SkipOnboarding } from "src/http/decorators/skip-onboarding.decorator"
import { GetDietPreferenceUseCase } from "src/modules/diet/diet-preference/application/use-cases/get-diet-preference.use-case"
import { UpdateDietPreferenceUseCase } from "src/modules/diet/diet-preference/application/use-cases/update-diet-preference.use-case"
import {
  UpdateDietPreferenceRequestDto,
  UpdateDietPreferenceResponseDto,
} from "src/modules/diet/diet-preference/http/dtos/update-diet-preference.dto"
import { CreateDietPreferenceUseCase } from "../application/use-cases/create-diet-preference.use-case"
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
    return this.createDietPreferenceUseCase.execute({
      dietType: createDietPreferenceDto.dietType,
      allergies: createDietPreferenceDto.allergies,
      generationType: createDietPreferenceDto.generationType,
      goal: createDietPreferenceDto.goal,
      mealsPerDay: createDietPreferenceDto.mealsPerDay,
      restrictions: createDietPreferenceDto.restrictions,
    })
  }

  @ApiOkResponse({ type: GetDietPreferenceResponseDto })
  @Get("diet-preferences/me")
  getDietPreference() {
    return this.getDietPreferenceUseCase.execute()
  }

  @Throttle({ heavy: { ttl: 60000, limit: 5 } })
  @ApiCreatedResponse({ type: UpdateDietPreferenceResponseDto })
  @Patch("diet-preferences/me")
  updateDietsPreference(@Body() updateDietPreferenceDto: UpdateDietPreferenceRequestDto) {
    return this.updateDietPreferenceUseCase.execute({
      dietType: updateDietPreferenceDto.dietType,
      allergies: updateDietPreferenceDto.allergies,
      generationType: updateDietPreferenceDto.generationType,
      goal: updateDietPreferenceDto.goal,
      mealsPerDay: updateDietPreferenceDto.mealsPerDay,
      restrictions: updateDietPreferenceDto.restrictions,
    })
  }
}
