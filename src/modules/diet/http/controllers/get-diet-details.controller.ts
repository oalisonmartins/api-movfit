import { Controller, Get, HttpCode, HttpStatus, Param } from "@nestjs/common"
import { ApiOkResponse, ApiTags } from "@nestjs/swagger"
import { ApiErrorResponses } from "src/http/decorators/api-error-responses.decorator"
import { GetDietUseCase } from "../../application/use-cases/get-diet.use-case"
import { GET_DIET_DETAILS_ERRORS } from "../constants/get-diet-details.constant"
import { GetDietRequestParamDto, GetDietResponseDto } from "../dtos/get-diet.dto"
import { DietDetailsPresenter } from "../presenters/diet-details.presenter"

@ApiTags("Diets")
@Controller("/diets")
export class GetDietDetailsController {
  constructor(private readonly getDietDetailsUseCase: GetDietUseCase) {}

  @ApiErrorResponses(GET_DIET_DETAILS_ERRORS)
  @ApiOkResponse({ type: GetDietResponseDto })
  @HttpCode(HttpStatus.OK)
  @Get("/me/:dietId")
  async handle(@Param() params: GetDietRequestParamDto) {
    const diet = await this.getDietDetailsUseCase.execute(params)
    return DietDetailsPresenter.toHttp({ diet })
  }
}
