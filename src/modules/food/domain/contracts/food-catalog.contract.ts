import type { FoodCatalogProduct } from "./types/food-catalog-product.type"

export abstract class FoodCatalog {
  abstract findByBarcode(barcode: string): Promise<FoodCatalogProduct | null>
}
