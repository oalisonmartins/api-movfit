import { Controller, Get, HttpCode, HttpStatus } from "@nestjs/common"
import { ApiOkResponse } from "@nestjs/swagger"
import { ApiErrorResponses } from "src/http/decorators/api-error-responses.decorator"
import { GetActiveDietsUseCase } from "../../application/use-cases/get-active-diets.use-case"
import { GetActiveDietsResponseDto } from "../dtos/get-active-diet.dto"
import { DietsDetailsPresenter } from "../presenters/diets-details.presenter"

@Controller("/diets")
export class GetActiveDietController {
  constructor(private readonly getActiveDietsUseCase: GetActiveDietsUseCase) {}

  @ApiOkResponse({ type: GetActiveDietsResponseDto })
  @HttpCode(HttpStatus.OK)
  @ApiErrorResponses()
  @Get("/me/active")
  async handle() {
    const diets = await this.getActiveDietsUseCase.execute()
    return DietsDetailsPresenter.toHttp({ diets })
  }
}
