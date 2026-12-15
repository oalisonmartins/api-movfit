import { Food } from "../../domain/entities/food.entity"

export interface GetFoodByBarcodeInput {
  barcode: string
}

export interface GetFoodByBarcodeOutput {
  food: Food
}
