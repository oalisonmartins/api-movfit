import { Controller, Delete, HttpCode, HttpStatus, Param } from "@nestjs/common"
import { ApiNoContentResponse, ApiTags } from "@nestjs/swagger"
import { ApiErrorResponses } from "src/http/decorators/api-error-responses.decorator"
import { DeleteDietUseCase } from "src/modules/diet/application/use-cases/delete-diet.use-case"
import { DeleteDietRequestParamDto } from "src/modules/diet/http/dtos/delete-diet.dto"
import { DELETE_DIET_ERRORS } from "../constants/delete-diet.constant"

@ApiTags("Diets")
@Controller("/diets")
export class DeleteDietController {
  constructor(private readonly deleteDietUseCase: DeleteDietUseCase) {}

  @ApiErrorResponses(DELETE_DIET_ERRORS)
  @ApiNoContentResponse()
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete("/me/:dietId")
  async handle(@Param() params: DeleteDietRequestParamDto) {
    await this.deleteDietUseCase.execute(params)
  }
}
