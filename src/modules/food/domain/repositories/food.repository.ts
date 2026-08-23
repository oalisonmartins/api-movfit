import { ListFoodsInput } from "../../application/types/list-foods.type"
import { Food } from "../entities/food.entity"

export abstract class FoodRepository {
  abstract findOne(language: string, foodId: string): Promise<Food | null>
  abstract findMany(language: string, input: ListFoodsInput): Promise<Food[]>
}
