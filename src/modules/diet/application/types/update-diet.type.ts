import { DietMealDraftInput } from "./create-diet.type"

export interface UpdateDietInput {
  dietId: string
  name?: string
  meals?: DietMealDraftInput[]
}
