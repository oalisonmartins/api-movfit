import { FoodHttpOutput } from "../../http/presenters/food.presenter"

export interface SearchFoodInput {
  name: string
  limit: number
  offset: number
}

export interface SearchFoodOutput {
  foods: FoodHttpOutput[]
}
