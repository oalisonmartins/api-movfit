export interface CreateDietMealFoodInput {
  foodId: string
  amount: number
}

export interface CreateDietMealRecipeInput {
  recipeId?: string
  name?: string
  description?: string
  coverImageUrl?: string
  category?: string
  ingredientFoods?: CreateDietMealFoodInput[]
}

export interface CreateDietMealInput {
  name: string
  scheduledTimeInSeconds: number
  foods: CreateDietMealFoodInput[]
  recipes?: CreateDietMealRecipeInput[]
}

/** Alimento da refeição como o app envia: sem `amount`, o planejador calcula a quantidade pela meta da pessoa. */
export interface DietMealFoodDraftInput {
  foodId: string
  amount?: number
}

export interface DietMealDraftInput extends Omit<CreateDietMealInput, "foods"> {
  foods: DietMealFoodDraftInput[]
}

export interface CreateDietInput {
  name?: string
  meals: DietMealDraftInput[]
}
