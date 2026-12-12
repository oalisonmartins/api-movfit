import { Controller, Get, HttpCode, HttpStatus, Param, UseInterceptors } from "@nestjs/common"
import { ApiOkResponse, ApiTags } from "@nestjs/swagger"
import { ApiErrorResponses } from "src/http/decorators/api-error-responses.decorator"
import { RequireLanguage } from "src/http/decorators/require-language.decorator"
import { RequireUnitSystem } from "src/http/decorators/require-unit-system.decorator"
import { ProfileContextInterceptor } from "src/http/interceptors/profile-context.interceptor"
import { GetDietMealsUseCase } from "../../application/use-cases/get-diet-meals.use-case"
import { GET_DIET_MEALS_ERRORS } from "../constants/get-diet-meals.constant"
import { GetDietMealsRequestParamDto, GetDietMealsResponseDto } from "../dtos/get-diet-meals.dto"
import { DietMealsPresenter } from "../presenters/diet-meals.presenter"

@ApiTags("Diets")
@Controller("/diets")
export class GetDietMealsController {
  constructor(private readonly getDietMealsUseCase: GetDietMealsUseCase) {}

  @RequireLanguage()
  @RequireUnitSystem()
  @UseInterceptors(ProfileContextInterceptor)
  @ApiErrorResponses(GET_DIET_MEALS_ERRORS)
  @ApiOkResponse({ type: GetDietMealsResponseDto })
  @HttpCode(HttpStatus.OK)
  @Get("/me/:dietId/meals")
  async handle(@Param() params: GetDietMealsRequestParamDto) {
    const { meals, unitSystem } = await this.getDietMealsUseCase.execute(params)
    return DietMealsPresenter.toHttp({ meals, unitSystem })
  }
}
