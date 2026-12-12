import { Body, Controller, HttpCode, HttpStatus, Param, Patch } from "@nestjs/common"
import { ApiOkResponse, ApiTags } from "@nestjs/swagger"
import { ApiErrorResponses } from "src/http/decorators/api-error-responses.decorator"
import { UpdateDietUseCase } from "../../application/use-cases/update-diet.use-case"
import { UPDATE_DIET_ERRORS } from "../constants/update-diet.constant"
import { UpdateDietRequestDto, UpdateDietRequestParamDto, UpdateDietResponseDto } from "../dtos/update-diet.dto"
import { DietDetailsPresenter } from "../presenters/diet-details.presenter"

@ApiTags("Diets")
@Controller("/diets")
export class UpdateDietController {
  constructor(private readonly updateDietUseCase: UpdateDietUseCase) {}

  @ApiOkResponse({ type: UpdateDietResponseDto })
  @HttpCode(HttpStatus.OK)
  @ApiErrorResponses(UPDATE_DIET_ERRORS)
  @Patch("/me/:dietId")
  async handle(@Param() params: UpdateDietRequestParamDto, @Body() body: UpdateDietRequestDto) {
    const diet = await this.updateDietUseCase.execute({ ...params, ...body })
    return DietDetailsPresenter.toHttp({ diet })
  }
}
