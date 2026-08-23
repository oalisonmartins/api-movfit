import { SearchFoodInput } from "../../application/types/search-food.types"
import { Food } from "../entities/food.entity"

export abstract class FoodRepository {
  abstract findOne(language: string, foodId: string): Promise<Food | null>
  abstract findMany(language: string, input: SearchFoodInput): Promise<Food[]>
}
