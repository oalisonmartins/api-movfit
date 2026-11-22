import type { FoodPortion } from "src/modules/food/domain/entities/food-portion.entity"
import type { FoodCategory } from "src/modules/food/domain/enums/food-category.enum"
import type { FoodSource } from "src/modules/food/domain/enums/food-source.enum"
import type { FoodTag } from "src/modules/food/domain/enums/food-tag.enum"

/** Alimento com o que o planejador precisa: macros por 100 g, classificação e medidas caseiras. */
export interface PlannerFood {
  id: string
  name: string
  source: FoodSource
  category: FoodCategory | null
  tags: FoodTag[]
  nutriScore: string | null
  caloriesPer100g: number
  proteinsPer100g: number
  carbohydratesPer100g: number
  fatsPer100g: number
  fibersPer100g: number | null
  portions: FoodPortion[]
}

/** Alimento candidato a sugestão, com quantas vezes a pessoa o usou recentemente. */
export interface SuggestionCandidate {
  food: PlannerFood
  timesUsed: number
}

export interface FindPlannerFoodsInput {
  language: string
  foodIds: string[]
}

export interface FindSuggestionCandidatesInput {
  language: string
  userId: string
  categories: FoodCategory[]
  excludedTags: FoodTag[]
  /** Considera o histórico (registros e dietas) a partir desta data. */
  usedSince: Date
}
