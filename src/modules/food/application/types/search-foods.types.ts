import { Food } from 'src/modules/food/domain/entities/food.entity'

export type SearchFoodsInput = {
  isRecipe?: boolean
  limit: number
  offset: number
}

export type SearchFoodsOutput = {
  total: number
  foods: Food[]
}
