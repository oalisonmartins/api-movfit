import type { Goal } from "src/modules/profile/domain/enums/goal.enum"
import type { MacroNutrients } from "../types/macro-target-calculation.type"

const PROTEIN_IN_GRAMS_PER_KG_BY_GOAL: Record<Goal, number> = {
  LOSE_FAT: 2,
  RECOMPOSITION: 2,
  GAIN_MUSCLE: 1.8,
  MAINTENANCE: 1.6,
}

const MINOR_PROTEIN_IN_GRAMS_PER_KG = 1.4
const KIDNEY_DISEASE_PROTEIN_IN_GRAMS_PER_KG = 0.8

const FAT_SHARE_BY_GOAL: Record<Goal, number> = {
  LOSE_FAT: 0.25,
  RECOMPOSITION: 0.25,
  GAIN_MUSCLE: 0.25,
  MAINTENANCE: 0.3,
}

const MIN_FAT_IN_GRAMS_PER_KG = 0.6
const DIABETES_MAX_CARBOHYDRATE_SHARE = 0.45
const FIBERS_IN_GRAMS_PER_1000_KCAL = 14
const ADDED_SUGARS_MAX_SHARE = 0.1
const TOTAL_SUGARS_MAX_SHARE = 0.18

const KCAL_PER_GRAM = { protein: 4, carbohydrate: 4, fat: 9, sugar: 4 }

interface DistributeMacrosInput {
  calories: number
  goal: Goal
  referenceWeightInKg: number
  isMinor: boolean
  hasDiabetes: boolean
  hasKidneyDisease: boolean
}

const resolveProteinPerKg = ({ goal, isMinor, hasKidneyDisease }: DistributeMacrosInput): number => {
  if (hasKidneyDisease) return KIDNEY_DISEASE_PROTEIN_IN_GRAMS_PER_KG
  if (isMinor) return MINOR_PROTEIN_IN_GRAMS_PER_KG

  return PROTEIN_IN_GRAMS_PER_KG_BY_GOAL[goal]
}

/**
 * Divide as calorias: proteína por kg do peso de referência, gordura pela fatia do objetivo (com mínimo por kg) e
 * carboidrato com o restante. Com diabetes, o carboidrato fica em até 45% das calorias (o excedente vai para gordura).
 * Fibra proporcional às calorias e açúcar adicionado em até 10% (OMS).
 */
export const distributeMacros = (input: DistributeMacrosInput): MacroNutrients => {
  const { calories, goal, referenceWeightInKg, hasDiabetes } = input
  const minFatInGrams = MIN_FAT_IN_GRAMS_PER_KG * referenceWeightInKg

  let proteinsInGrams = resolveProteinPerKg(input) * referenceWeightInKg
  let fatsInGrams = Math.max((calories * FAT_SHARE_BY_GOAL[goal]) / KCAL_PER_GRAM.fat, minFatInGrams)

  const remainingKcal = () => calories - proteinsInGrams * KCAL_PER_GRAM.protein - fatsInGrams * KCAL_PER_GRAM.fat

  if (remainingKcal() < 0) {
    fatsInGrams = minFatInGrams
  }

  if (remainingKcal() < 0) {
    proteinsInGrams = Math.max((calories - fatsInGrams * KCAL_PER_GRAM.fat) / KCAL_PER_GRAM.protein, 0)
  }

  let carbohydratesInKcal = Math.max(remainingKcal(), 0)

  if (hasDiabetes) {
    const maxCarbohydratesInKcal = calories * DIABETES_MAX_CARBOHYDRATE_SHARE

    if (carbohydratesInKcal > maxCarbohydratesInKcal) {
      fatsInGrams += (carbohydratesInKcal - maxCarbohydratesInKcal) / KCAL_PER_GRAM.fat
      carbohydratesInKcal = maxCarbohydratesInKcal
    }
  }

  return {
    proteinsInGrams: Math.round(proteinsInGrams),
    carbohydratesInGrams: Math.round(carbohydratesInKcal / KCAL_PER_GRAM.carbohydrate),
    fatsInGrams: Math.round(fatsInGrams),
    fibersInGrams: Math.round((calories / 1000) * FIBERS_IN_GRAMS_PER_1000_KCAL),
    addedSugarsInGrams: Math.round((calories * ADDED_SUGARS_MAX_SHARE) / KCAL_PER_GRAM.sugar),
    totalSugarsInGrams: Math.round((calories * TOTAL_SUGARS_MAX_SHARE) / KCAL_PER_GRAM.sugar),
  }
}
