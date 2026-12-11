import { Diet } from "../../domain/entities/diet.entity"
import { DietDetailsPresenter, DietHttpOutput } from "./diet-details.presenter"

interface ActiveDietPresenterInput {
  diet: Diet | null
}

export interface ActiveDietHttpResponse {
  diet: DietHttpOutput | null
}

export class ActiveDietPresenter {
  static toHttp({ diet }: ActiveDietPresenterInput): ActiveDietHttpResponse {
    return {
      diet: diet === null ? null : DietDetailsPresenter.toHttp({ diet }).diet,
    }
  }
}
