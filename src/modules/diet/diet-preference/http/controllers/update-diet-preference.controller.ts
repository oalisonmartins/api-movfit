import { Body, Controller, HttpCode, HttpStatus, Patch } from "@nestjs/common"
import { ApiOkResponse, ApiTags } from "@nestjs/swagger"
import { Throttle } from "@nestjs/throttler"
import { ApiErrorResponses } from "src/http/decorators/api-error-responses.decorator"
import { UpdateDietPreferenceUseCase } from "../../application/use-cases/update-diet-preference.use-case"
import { UPDATE_DIET_PREFERENCE_ERRORS } from "../constants/update-diet-preference.constant"
import { UpdateDietPreferenceRequestDto, UpdateDietPreferenceResponseDto } from "../dtos/update-diet-preference.dto"
import { DietPreferencePresenter } from "../presenters/diet-preference.presenter"

@ApiTags("Diet-Preferences")
@Controller("/diet-preferences")
export class UpdateDietPreferenceController {
  constructor(private readonly updateDietPreferenceUseCase: UpdateDietPreferenceUseCase) {}

  @ApiErrorResponses(UPDATE_DIET_PREFERENCE_ERRORS)
  @ApiOkResponse({ type: UpdateDietPreferenceResponseDto })
  @HttpCode(HttpStatus.OK)
  @Throttle({ heavy: { ttl: 60000, limit: 5 } })
  @Patch("/me")
  async handle(@Body() body: UpdateDietPreferenceRequestDto) {
    const { dietPreference } = await this.updateDietPreferenceUseCase.execute(body)
    return DietPreferencePresenter.toHttp({ dietPreference })
  }
}
