import { UnitSystem } from "src/shared/enums/unit-system.enum"
import { Meal } from "../../meal/domain/entities/meal.entity"
import { MealHttpOutput, MealPresenter } from "../../meal/http/presenters/meal.presenter"

interface DietMealsPresenterInput {
  meals: Meal[]
  unitSystem: UnitSystem
}

export interface DietMealsHttpResponse {
  unitSystem: UnitSystem
  meals: MealHttpOutput[]
}

export class DietMealsPresenter {
  static toHttp({ meals, unitSystem }: DietMealsPresenterInput): DietMealsHttpResponse {
    return {
      unitSystem,
      meals: meals.map(meal => MealPresenter.toHttp(meal, unitSystem)),
    }
  }
}
