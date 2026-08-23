import { FoodHttpOutput } from "../../http/presenters/food.presenter"

export interface ListFoodsInput {
  name?: string
  limit: number
  offset: number
}

export interface ListFoodsOutput {
  foods: FoodHttpOutput[]
}
