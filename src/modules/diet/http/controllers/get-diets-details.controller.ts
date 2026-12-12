import { Controller, Get, HttpCode, HttpStatus, Query } from "@nestjs/common"
import { ApiOkResponse, ApiTags } from "@nestjs/swagger"
import { ApiErrorResponses } from "src/http/decorators/api-error-responses.decorator"
import { GetDietsUseCase } from "../../application/use-cases/get-diets.use-case"
import { GET_DIETS_DETAILS_ERRORS } from "../constants/get-diets-details.constant"
import { GetDietsRequestQueryDto, GetDietsResponseDto } from "../dtos/get-diets.dto"
import { DietsDetailsPresenter } from "../presenters/diets-details.presenter"

@ApiTags("Diets")
@Controller("/diets")
export class GetDietsDetailsController {
  constructor(private readonly getDietsUseCase: GetDietsUseCase) {}

  @ApiOkResponse({ type: GetDietsResponseDto })
  @HttpCode(HttpStatus.OK)
  @ApiErrorResponses(GET_DIETS_DETAILS_ERRORS)
  @Get("/me")
  async handle(@Query() query: GetDietsRequestQueryDto) {
    const { items, pagination } = await this.getDietsUseCase.execute(query)
    return DietsDetailsPresenter.toHttp({ diets: items, pagination })
  }
}
