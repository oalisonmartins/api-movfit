import type { DietType } from "src/modules/diet/diet-preference/domain/enums/diet-type.enum"
import type { PlannerNutrients } from "../../types/planner-nutrients.type"

const KCAL_PER_GRAM_OF_CARBOHYDRATE = 4
const KCAL_PER_GRAM_OF_FAT = 9

const CARBOHYDRATE_CEILINGS: Partial<Record<DietType, { maxCalorieShare: number; minGrams: number }>> = {
  KETO: { maxCalorieShare: 0.08, minGrams: 20 },
  LOW_CARB: { maxCalorieShare: 0.2, minGrams: 50 },
}

export const adaptTargetToDietType = (target: PlannerNutrients, dietType: DietType): PlannerNutrients => {
  const ceiling = CARBOHYDRATE_CEILINGS[dietType]

  if (!ceiling) return target

  const maxCarbohydratesInGrams = Math.max(
    ceiling.minGrams,
    (target.calories * ceiling.maxCalorieShare) / KCAL_PER_GRAM_OF_CARBOHYDRATE,
  )

  if (target.carbohydratesInGrams <= maxCarbohydratesInGrams) return target

  const releasedCalories = (target.carbohydratesInGrams - maxCarbohydratesInGrams) * KCAL_PER_GRAM_OF_CARBOHYDRATE

  return {
    ...target,
    carbohydratesInGrams: maxCarbohydratesInGrams,
    fatsInGrams: target.fatsInGrams + releasedCalories / KCAL_PER_GRAM_OF_FAT,
  }
}
