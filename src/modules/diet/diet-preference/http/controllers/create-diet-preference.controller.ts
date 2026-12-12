import { Body, Controller, HttpCode, HttpStatus, Post } from "@nestjs/common"
import { ApiCreatedResponse, ApiTags } from "@nestjs/swagger"
import { Throttle } from "@nestjs/throttler"
import { ApiErrorResponses } from "src/http/decorators/api-error-responses.decorator"
import { SkipOnboarding } from "src/http/decorators/skip-onboarding.decorator"
import { CreateDietPreferenceUseCase } from "../../application/use-cases/create-diet-preference.use-case"
import { CREATE_DIET_PREFERENCE_ERRORS } from "../constants/create-diet-preference.constant"
import { CreateDietPreferenceRequestDto, CreateDietPreferenceResponseDto } from "../dtos/create-diet-preference.dto"
import { DietPreferencePresenter } from "../presenters/diet-preference.presenter"

@ApiTags("Diet-Preferences")
@Controller("/diet-preferences")
export class CreateDietPreferenceController {
  constructor(private readonly createDietPreferenceUseCase: CreateDietPreferenceUseCase) {}

  @ApiErrorResponses(CREATE_DIET_PREFERENCE_ERRORS)
  @ApiCreatedResponse({ type: CreateDietPreferenceResponseDto })
  @HttpCode(HttpStatus.CREATED)
  @SkipOnboarding()
  @Throttle({ heavy: { ttl: 60000, limit: 5 } })
  @Post()
  async handle(@Body() body: CreateDietPreferenceRequestDto) {
    const { dietPreference } = await this.createDietPreferenceUseCase.execute(body)
    return DietPreferencePresenter.toHttp({ dietPreference })
  }
}
