interface ToHttpPresenterInputData {
  calories: {
    target: number
    consumed: number
  }
  proteinsInGrams: {
    target: number
    consumed: number
  }
  carbohydratesInGrams: {
    target: number
    consumed: number
  }
  fatsInGrams: {
    target: number
    consumed: number
  }
  fibersInGrams: {
    target: number
    consumed: number
  }
  addedSugarsInGrams: {
    target: number
    consumed: number
  }
  totalSugarsInGrams: {
    target: number
    consumed: number
  }
}

export class NutritionProgressPresenter {
  static getProgress(consumed: number, target: number) {
    return Math.min(Math.max(Number(((consumed / target) * 100).toFixed(2)), 0), 100)
  }

  static toHttp({
    calories,
    carbohydratesInGrams,
    fatsInGrams,
    proteinsInGrams,
    addedSugarsInGrams,
    fibersInGrams,
    totalSugarsInGrams,
  }: ToHttpPresenterInputData) {
    return {
      nutritionProgress: [
        {
          key: "calories",
          label: "Calorias",
          unit: "kcal",
          target: calories.target,
          consumed: calories.consumed,
          progress: NutritionProgressPresenter.getProgress(calories.consumed, calories.target),
        },
        {
          key: "proteins",
          label: "Proteínas",
          unit: "g",
          target: proteinsInGrams.target,
          consumed: proteinsInGrams.consumed,
          progress: NutritionProgressPresenter.getProgress(proteinsInGrams.consumed, proteinsInGrams.target),
        },
        {
          key: "carbohydrates",
          label: "Carboidratos",
          unit: "g",
          target: carbohydratesInGrams.target,
          consumed: carbohydratesInGrams.consumed,
          progress: NutritionProgressPresenter.getProgress(carbohydratesInGrams.consumed, carbohydratesInGrams.target),
        },
        {
          key: "fats",
          label: "Gorduras",
          unit: "g",
          target: fatsInGrams.target,
          consumed: fatsInGrams.consumed,
          progress: NutritionProgressPresenter.getProgress(fatsInGrams.consumed, fatsInGrams.target),
        },
        {
          key: "fibers",
          label: "Fibras",
          unit: "g",
          target: fibersInGrams.target,
          consumed: fibersInGrams.consumed,
          progress: NutritionProgressPresenter.getProgress(fibersInGrams.consumed, fibersInGrams.target),
        },
        {
          key: "added_sugars",
          label: "Açúcares adicionados",
          unit: "g",
          target: addedSugarsInGrams.target,
          consumed: addedSugarsInGrams.consumed,
          progress: NutritionProgressPresenter.getProgress(addedSugarsInGrams.consumed, addedSugarsInGrams.target),
        },
        {
          key: "total_sugars",
          label: "Açúcares totais",
          unit: "g",
          target: totalSugarsInGrams.target,
          consumed: totalSugarsInGrams.consumed,
          progress: NutritionProgressPresenter.getProgress(totalSugarsInGrams.consumed, totalSugarsInGrams.target),
        },
      ],
    }
  }
}
