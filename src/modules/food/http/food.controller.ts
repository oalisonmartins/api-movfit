import { Controller, Get, Query, UseInterceptors } from "@nestjs/common"
import { ApiOkResponse } from "@nestjs/swagger"
import { RequireLanguage } from "src/common/decorators/require-language.decorator"
import { ListFoodsUseCase } from "src/modules/food/application/use-cases/list-foods.use-case"
import { ListFoodsRequestDto, ListFoodsResponseDto } from "src/modules/food/http/dtos/list-foods.dto"
import { RequireLanguageInterceptor } from "../../../common/interceptors/require-language.interceptor"

@Controller()
export class FoodController {
  constructor(private readonly listFoodsUseCase: ListFoodsUseCase) {}

  @RequireLanguage()
  @UseInterceptors(RequireLanguageInterceptor)
  @ApiOkResponse({ type: ListFoodsResponseDto })
  @Get("foods")
  listFoods(@Query() listFoods: ListFoodsRequestDto) {
    return this.listFoodsUseCase.execute({
      name: listFoods.name,
      limit: listFoods.limit ?? 10,
      offset: listFoods.offset ?? 0,
    })
  }
}
