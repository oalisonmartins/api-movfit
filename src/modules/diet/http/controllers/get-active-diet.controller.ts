import { Controller, Get, HttpCode, HttpStatus } from "@nestjs/common"
import { ApiOkResponse, ApiTags } from "@nestjs/swagger"
import { ApiErrorResponses } from "src/http/decorators/api-error-responses.decorator"
import { GetActiveDietUseCase } from "../../application/use-cases/get-active-diet.use-case"
import { GetActiveDietResponseDto } from "../dtos/get-active-diet.dto"
import { ActiveDietPresenter } from "../presenters/active-diet.presenter"

@ApiTags("Diets")
@Controller("/diets")
export class GetActiveDietController {
  constructor(private readonly getActiveDietUseCase: GetActiveDietUseCase) {}

  @ApiOkResponse({ type: GetActiveDietResponseDto })
  @HttpCode(HttpStatus.OK)
  @ApiErrorResponses()
  @Get("/me/active")
  async handle() {
    const diet = await this.getActiveDietUseCase.execute()
    return ActiveDietPresenter.toHttp({ diet })
  }
}
