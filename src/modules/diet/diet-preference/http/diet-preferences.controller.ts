import { Body, Controller, Get, Patch, Post } from "@nestjs/common"
import { ApiCreatedResponse, ApiOkResponse } from "@nestjs/swagger"
import { Throttle } from "@nestjs/throttler"
import { ApiErrorResponses } from "src/http/decorators/api-error-responses.decorator"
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
import { DietPreferencePresenter } from "./presenters/diet-preference.presenter"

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
  @ApiErrorResponses({ 400: ["HTTP_ERROR"], 409: ["DIET_PREFERENCE_ALREADY_EXISTS"] }, { skipOnboarding: true })
  @Post("diet-preferences")
  async createDietPreference(@Body() createDietPreferenceDto: CreateDietPreferenceRequestDto) {
    const { dietPreference } = await this.createDietPreferenceUseCase.execute({
      dietType: createDietPreferenceDto.dietType,
      allergies: createDietPreferenceDto.allergies,
      mealsPerDay: createDietPreferenceDto.mealsPerDay,
      restrictions: createDietPreferenceDto.restrictions,
    })

    return { dietPreference: DietPreferencePresenter.toHttp(dietPreference) }
  }

  @ApiOkResponse({ type: GetDietPreferenceResponseDto })
  @ApiErrorResponses({ 403: ["INCOMPLETE_ACCOUNT"] })
  @Get("diet-preferences/me")
  async getDietPreference() {
    const { dietPreference } = await this.getDietPreferenceUseCase.execute()

    return { dietPreference: DietPreferencePresenter.toHttp(dietPreference) }
  }

  @Throttle({ heavy: { ttl: 60000, limit: 5 } })
  @ApiCreatedResponse({ type: UpdateDietPreferenceResponseDto })
  @ApiErrorResponses({ 400: ["HTTP_ERROR"], 403: ["INCOMPLETE_ACCOUNT"] })
  @Patch("diet-preferences/me")
  async updateDietsPreference(@Body() updateDietPreferenceDto: UpdateDietPreferenceRequestDto) {
    const { dietPreference } = await this.updateDietPreferenceUseCase.execute({
      dietType: updateDietPreferenceDto.dietType,
      allergies: updateDietPreferenceDto.allergies,
      mealsPerDay: updateDietPreferenceDto.mealsPerDay,
      restrictions: updateDietPreferenceDto.restrictions,
    })

    return { dietPreference: DietPreferencePresenter.toHttp(dietPreference) }
  }
}
