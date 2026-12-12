import { Controller, HttpCode, HttpStatus, Param, Patch } from "@nestjs/common"
import { ApiNoContentResponse, ApiTags } from "@nestjs/swagger"
import { ApiErrorResponses } from "src/http/decorators/api-error-responses.decorator"
import { DeactivateDietUseCase } from "../../application/use-cases/deactivate-diet.use-case"
import { DEACTIVATE_DIET_ERRORS } from "../constants/deactivate-diet.constant"
import { DeactivateDietRequestParamDto } from "../dtos/deactivate-diet.dto"

@ApiTags("Diets")
@Controller("/diets")
export class DeactivateDietController {
  constructor(private readonly deactivateDietUseCase: DeactivateDietUseCase) {}

  @ApiErrorResponses(DEACTIVATE_DIET_ERRORS)
  @ApiNoContentResponse()
  @HttpCode(HttpStatus.NO_CONTENT)
  @Patch("/me/:dietId/deactivate")
  async handle(@Param() params: DeactivateDietRequestParamDto) {
    await this.deactivateDietUseCase.execute(params)
  }
}
