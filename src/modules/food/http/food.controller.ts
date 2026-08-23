import { Controller, Get, HttpCode, HttpStatus, Query, UseInterceptors } from "@nestjs/common"
import { ApiOkResponse } from "@nestjs/swagger"
import { RequireLanguage } from "src/common/decorators/require-language.decorator"
import { SearchFoodUsecase } from "src/modules/food/application/usecases/search-food.usecase"
import { SearchFoodRequestDto, SearchFoodResponseDto } from "src/modules/food/http/dtos/search-food.dto"
import { RequireLanguageInterceptor } from "../../../common/interceptors/require-language.interceptor"

@Controller()
export class FoodController {
  constructor(private readonly searchFoodUsecase: SearchFoodUsecase) {}

  @RequireLanguage()
  @UseInterceptors(RequireLanguageInterceptor)
  @ApiOkResponse({ type: SearchFoodResponseDto })
  @HttpCode(HttpStatus.OK)
  @Get("foods")
  searchFood(@Query() searchFoodDto: SearchFoodRequestDto) {
    return this.searchFoodUsecase.execute({
      name: searchFoodDto.name,
      limit: searchFoodDto.limit ?? 10,
      offset: searchFoodDto.offset ?? 0,
    })
  }
}
