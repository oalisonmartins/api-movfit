import type { Page } from "src/shared/types/page.type"
import { Diet } from "../../domain/entities/diet.entity"
import { DietDetailsPresenter, DietHttpOutput } from "./diet-details.presenter"

interface DietsDetailsPresenterInput {
  diets: Diet[]
  pagination?: Page<Diet>["pagination"]
}

export interface DietsDetailsHttpResponse {
  pagination?: Page<Diet>["pagination"]
  diets: DietHttpOutput[]
}

export class DietsDetailsPresenter {
  static toHttp({ diets, pagination }: DietsDetailsPresenterInput): DietsDetailsHttpResponse {
    return {
      ...(pagination === undefined ? {} : { pagination }),
      diets: diets.map(diet => DietDetailsPresenter.toHttp({ diet }).diet),
    }
  }
}
