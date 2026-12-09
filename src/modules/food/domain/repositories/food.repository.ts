import { ListFoodsInput } from "../../application/types/list-foods.type"
import { Food } from "../entities/food.entity"
import { CreateCatalogFoodInput } from "./types/create-catalog-food.type"
import { FindFoodByBarcodeInput } from "./types/find-food-by-barcode.type"
import { SaveSearchCatalogFoodsInput } from "./types/save-search-catalog-foods.type"

export abstract class FoodRepository {
  abstract findOne(language: string, foodId: string): Promise<Food | null>
  abstract findManyByIds(language: string, foodIds: string[]): Promise<Food[]>
  abstract findMany(language: string, input: ListFoodsInput): Promise<Food[]>
  abstract findByBarcode(input: FindFoodByBarcodeInput): Promise<Food | null>
  abstract createFromCatalog(input: CreateCatalogFoodInput): Promise<Food>
  abstract saveSearchCatalogFoods(input: SaveSearchCatalogFoodsInput): Promise<Food[]>
}
