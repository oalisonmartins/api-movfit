import type { Food } from "../../domain/entities/food.entity"

export interface ListFoodsInput {
  name?: string
  limit?: number
  offset?: number
}

export interface ListFoodsOutput {
  foods: Food[]
}
