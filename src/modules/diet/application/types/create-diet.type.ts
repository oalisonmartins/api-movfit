import { HttpOutput } from "../../http/presenters/diet.presenter"

export interface CreateDietInput {
  name?: string
  meals: {
    name: string
    scheduledTimeInSeconds: number
    foods: {
      foodId: string
      amountInGrams: number
    }[]
  }[]
}

export interface CreateDietOutput {
  diet: HttpOutput
}
