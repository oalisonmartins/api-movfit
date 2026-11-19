export interface CreateDietMealFoodInput {
  foodId: string
  /** Quantidade em g (METRIC) ou oz (IMPERIAL), conforme o sistema de medidas do usuário. */
  amount: number
}

/**
 * Uma receita da refeição é enviada de uma das duas formas:
 * - `recipeId`, para vincular uma receita já existente do usuário;
 * - `name` + `ingredientFoods`, para criar uma receita nova junto com a dieta.
 */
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

export interface CreateDietInput {
  name?: string
  meals: CreateDietMealInput[]
}
