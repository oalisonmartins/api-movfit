import type { UnitSystem } from "src/shared/enums/unit-system.enum"
import type { Page, Pagination } from "src/shared/types/page.type"
import type { Recipe } from "../../domain/entities/recipe.entity"

export interface GetRecipesInput extends Partial<Pagination> {
  isArchived?: boolean
}

export interface GetRecipesOutput {
  recipes: Recipe[]
  pagination: Page<Recipe>["pagination"]
  unitSystem: UnitSystem
}
