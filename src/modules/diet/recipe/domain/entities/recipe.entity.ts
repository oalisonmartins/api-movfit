import { RecipeFood } from "./recipe-food.entity"

export class Recipe {
  id!: string
  userId!: string
  name!: string
  description!: string | null
  coverImageUrl!: string | null
  category!: string | null
  archivedAt!: Date | null
  createdAt!: Date
  updatedAt!: Date
  ingredientFoods!: RecipeFood[]
}
