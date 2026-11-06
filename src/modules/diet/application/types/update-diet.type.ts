import { CreateDietMealInput } from "./create-diet.type"

export interface UpdateDietInput {
  dietId: string
  name?: string
  meals: CreateDietMealInput[]
}
