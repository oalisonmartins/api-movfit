import { Body, Controller, HttpCode, HttpStatus, Post } from "@nestjs/common"
import { ApiCreatedResponse, ApiTags } from "@nestjs/swagger"
import { ApiErrorResponses } from "src/http/decorators/api-error-responses.decorator"
import { CreateDietUseCase } from "../../application/use-cases/create-diet.use-case"
import { CREATE_DIET_ERRORS } from "../constants/create-diet.constant"
import { CreateDietRequestDto, CreateDietResponseDto } from "../dtos/create-diet.dto"
import { DietDetailsPresenter } from "../presenters/diet-details.presenter"

@ApiTags("Diets")
@Controller("/diets")
export class CreateDietController {
  constructor(private readonly createDietUseCase: CreateDietUseCase) {}

  @ApiCreatedResponse({ type: CreateDietResponseDto })
  @HttpCode(HttpStatus.CREATED)
  @ApiErrorResponses(CREATE_DIET_ERRORS)
  @Post()
  async handle(@Body() body: CreateDietRequestDto) {
    const diet = await this.createDietUseCase.execute(body)
    return DietDetailsPresenter.toHttp({ diet })
  }
}
