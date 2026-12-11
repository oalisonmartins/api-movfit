import { Controller, Delete, HttpCode, HttpStatus } from "@nestjs/common"
import { ApiNoContentResponse } from "@nestjs/swagger"
import { ApiErrorResponses } from "src/http/decorators/api-error-responses.decorator"
import { DeactivateDietsUseCase } from "../../application/use-cases/deactivate-diets.use-case"
import { DEACTIVATE_DIET_ERRORS } from "../constants/deactivate-diet.constant"

@Controller("/diets")
export class DeactivateDietController {
  constructor(private readonly deactivateDietsUseCase: DeactivateDietsUseCase) {}

  @ApiErrorResponses(DEACTIVATE_DIET_ERRORS)
  @ApiNoContentResponse()
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete("/me/active")
  async handle() {
    await this.deactivateDietsUseCase.execute()
  }
}
