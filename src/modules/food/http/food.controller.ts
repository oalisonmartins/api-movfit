import { Controller, Get, Param, Query, UseInterceptors } from "@nestjs/common"
import { ApiOkResponse, ApiOperation } from "@nestjs/swagger"
import { Throttle } from "@nestjs/throttler"
import { ApiErrorResponses } from "src/http/decorators/api-error-responses.decorator"
import { RequireLanguage } from "src/http/decorators/require-language.decorator"
import { ProfileContextInterceptor } from "src/http/interceptors/profile-context.interceptor"
import { ListFoodsUseCase } from "src/modules/food/application/use-cases/list-foods.use-case"
import { ListFoodsRequestDto, ListFoodsResponseDto } from "src/modules/food/http/dtos/list-foods.dto"
import { GetFoodByBarcodeUseCase } from "../application/use-cases/get-food-by-barcode.use-case"
import { GetFoodByBarcodeRequestParamsDto, GetFoodByBarcodeResponseDto } from "./dtos/get-food-by-barcode.dto"
import { FoodPresenter } from "./presenters/food.presenter"

@Controller()
export class FoodController {
  constructor(
    private readonly listFoodsUseCase: ListFoodsUseCase,
    private readonly getFoodByBarcodeUseCase: GetFoodByBarcodeUseCase,
  ) {}

  @RequireLanguage()
  @UseInterceptors(ProfileContextInterceptor)
  @ApiOperation({
    summary: "Busca alimentos pelo nome",
    description:
      "Busca no banco (TACO, Open Food Facts e alimentos já salvos da USDA) ignorando acentos. Na primeira página, se faltar resultado e o termo tiver 3 letras ou mais, completa com a USDA FoodData Central e salva os alimentos com source USDA.",
  })
  @ApiOkResponse({ type: ListFoodsResponseDto })
  @ApiErrorResponses({ 400: ["HTTP_ERROR"], 403: ["INCOMPLETE_ACCOUNT"], 500: ["FOOD_CATALOG_UNAVAILABLE"] })
  @Get("foods")
  async listFoods(@Query() listFoods: ListFoodsRequestDto) {
    const { foods } = await this.listFoodsUseCase.execute({
      name: listFoods.name,
      limit: listFoods.limit ?? 10,
      offset: listFoods.offset ?? 0,
    })

    return { foods: foods.map(food => FoodPresenter.toHttp({ food })) }
  }

  @RequireLanguage()
  @UseInterceptors(ProfileContextInterceptor)
  @Throttle({ heavy: { ttl: 60000, limit: 30 } })
  @ApiOperation({
    summary: "Busca um alimento pelo código de barras",
    description:
      "Procura no banco e, se não houver, na Open Food Facts. O produto encontrado lá é salvo com source OPENFOODFACTS e devolvido com id.",
  })
  @ApiOkResponse({ type: GetFoodByBarcodeResponseDto })
  @ApiErrorResponses({
    400: ["HTTP_ERROR"],
    403: ["INCOMPLETE_ACCOUNT"],
    404: ["FOOD_NOT_FOUND_BY_BARCODE"],
    500: ["FOOD_CATALOG_UNAVAILABLE"],
  })
  @Get("foods/barcode/:barcode")
  async getFoodByBarcode(@Param() params: GetFoodByBarcodeRequestParamsDto): Promise<GetFoodByBarcodeResponseDto> {
    const food = await this.getFoodByBarcodeUseCase.execute({ barcode: params.barcode })

    return { food: FoodPresenter.toHttp({ food }) }
  }
}
