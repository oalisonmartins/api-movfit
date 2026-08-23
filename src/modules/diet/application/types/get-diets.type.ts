import { DietHttpOutput } from "../../http/presenters/diet.presenter"

export interface GetDietsInput {
  isActive?: boolean
}

export interface GetDietsOutput {
  diets: DietHttpOutput[]
}
