import { Controller, Get, HttpCode, HttpStatus } from "@nestjs/common"
import { ApiOkResponse, ApiTags } from "@nestjs/swagger"
import { ApiErrorResponses } from "src/http/decorators/api-error-responses.decorator"
import { GetDietPreferenceDetailsUseCase } from "../../application/use-cases/get-diet-preference-details.use-case"
import { GET_DIET_PREFERENCE_DETAILS_ERRORS } from "../constants/get-diet-preference-details.constant"
import { GetDietPreferenceDetailsResponseDto } from "../dtos/get-diet-preference-details.dto"
import { DietPreferencePresenter } from "../presenters/diet-preference.presenter"

@ApiTags("Diet-Preferences")
@Controller("/diet-preferences")
export class GetDietPreferenceDetailsController {
  constructor(private readonly getDietPreferenceDetailsUseCase: GetDietPreferenceDetailsUseCase) {}

  @ApiErrorResponses(GET_DIET_PREFERENCE_DETAILS_ERRORS)
  @ApiOkResponse({ type: GetDietPreferenceDetailsResponseDto })
  @HttpCode(HttpStatus.OK)
  @Get("/me")
  async handle() {
    const { dietPreference } = await this.getDietPreferenceDetailsUseCase.execute()
    return DietPreferencePresenter.toHttp({ dietPreference })
  }
}
