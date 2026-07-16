interface ToHttpPresenterInputData {
  caloriesInKcal: {
    target: number;
    consumed: number;
  };
  proteinsInGrams: {
    target: number;
    consumed: number;
  };
  carbsInGrams: {
    target: number;
    consumed: number;
  };
  fatsInGrams: {
    target: number;
    consumed: number;
  };
}

export class NutritionProgressPresenter {
  static toHttp({ caloriesInKcal, carbsInGrams, fatsInGrams, proteinsInGrams }: ToHttpPresenterInputData) {
    return {
      nutritionProgress: [
        {
          key: "calories",
          label: "Calorias",
          unit: "kcal",
          target: caloriesInKcal.target,
          consumed: caloriesInKcal.consumed,
          progress: Math.min(
            Math.max(Number(((caloriesInKcal.consumed / caloriesInKcal.target) * 100).toFixed(2)), 100),
            0
          ),
        },
        {
          key: "proteins",
          label: "Proteínas",
          unit: "g",
          target: proteinsInGrams.target,
          consumed: proteinsInGrams.consumed,
          progress: Math.min(
            Math.max(Number(((proteinsInGrams.consumed / proteinsInGrams.target) * 100).toFixed(2)), 100),
            0
          ),
        },
        {
          key: "carbs",
          label: "Carboidratos",
          unit: "g",
          target: carbsInGrams.target,
          consumed: carbsInGrams.consumed,
          progress: Math.min(
            Math.max(Number(((carbsInGrams.consumed / carbsInGrams.target) * 100).toFixed(2)), 100),
            0
          ),
        },
        {
          key: "fats",
          label: "Gorduras",
          unit: "g",
          target: fatsInGrams.target,
          consumed: fatsInGrams.consumed,
          progress: Math.min(Math.max(Number(((fatsInGrams.consumed / fatsInGrams.target) * 100).toFixed(2)), 100), 0),
        },
      ],
    };
  }
}
