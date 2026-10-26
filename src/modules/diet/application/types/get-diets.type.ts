import { HttpOutput } from "../../http/presenters/diet.presenter"

export interface GetDietsInput {
  isActive?: boolean
}

export interface GetDietsOutput {
  diets: HttpOutput[]
}
