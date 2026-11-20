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

export interface CreateDietInput {
  name?: string
  meals: CreateDietMealInput[]
}
