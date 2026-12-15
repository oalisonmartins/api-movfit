import { Controller, Get, HttpCode, HttpStatus, Param, UseInterceptors } from "@nestjs/common"
import { ApiOkResponse, ApiOperation, ApiTags } from "@nestjs/swagger"
import { Throttle } from "@nestjs/throttler"
import { ApiErrorResponses } from "src/http/decorators/api-error-responses.decorator"
import { RequireLanguage } from "src/http/decorators/require-language.decorator"
import { ProfileContextInterceptor } from "src/http/interceptors/profile-context.interceptor"
import { GetFoodByBarcodeUseCase } from "../../application/use-cases/get-food-by-barcode.use-case"
import {
  GET_FOOD_BY_BARCODE_API_OPERATION,
  GET_FOOD_BY_BARCODE_ERRORS,
} from "../constants/get-food-by-barcode.constant"
import { GetFoodByBarcodeRequestParamsDto, GetFoodByBarcodeResponseDto } from "../dtos/get-food-by-barcode.dto"
import { FoodPresenter } from "../presenters/food.presenter"

@ApiTags("Foods")
@Controller("/foods")
export class GetFoodByBarcodeController {
  constructor(private readonly getFoodByBarcodeUseCase: GetFoodByBarcodeUseCase) {}

  @ApiErrorResponses(GET_FOOD_BY_BARCODE_ERRORS)
  @ApiOperation(GET_FOOD_BY_BARCODE_API_OPERATION)
  @RequireLanguage()
  @UseInterceptors(ProfileContextInterceptor)
  @Throttle({ heavy: { ttl: 60000, limit: 30 } })
  @ApiOkResponse({ type: GetFoodByBarcodeResponseDto })
  @HttpCode(HttpStatus.OK)
  @Get("/barcode/:barcode")
  async handle(@Param() params: GetFoodByBarcodeRequestParamsDto) {
    const { food } = await this.getFoodByBarcodeUseCase.execute(params)
    return FoodPresenter.toHttp({ food })
  }
}
