import { Controller, HttpCode, HttpStatus, Param, Patch } from "@nestjs/common"
import { ApiNoContentResponse, ApiTags } from "@nestjs/swagger"
import { ApiErrorResponses } from "src/http/decorators/api-error-responses.decorator"
import { ActivateDietUseCase } from "../../application/use-cases/activate-diet.use-case"
import { ACTIVATE_DIET_ERRORS } from "../constants/activate-diet.constant"
import { ActivateDietRequestParamDto } from "../dtos/activate-diet.dto"

@ApiTags("Diets")
@Controller("/diets")
export class ActivateDietController {
  constructor(private readonly activateDietUseCase: ActivateDietUseCase) {}

  @ApiErrorResponses(ACTIVATE_DIET_ERRORS)
  @ApiNoContentResponse()
  @HttpCode(HttpStatus.NO_CONTENT)
  @Patch("/me/:dietId/activate")
  async handle(@Param() params: ActivateDietRequestParamDto) {
    await this.activateDietUseCase.execute(params)
  }
}
