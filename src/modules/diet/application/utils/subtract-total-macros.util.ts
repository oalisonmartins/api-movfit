import { DietTotalMacrosInput } from "../../domain/repositories/types/diet-total-macros.type"

export const subtractTotalMacros = (
  minuend: DietTotalMacrosInput,
  subtrahend: DietTotalMacrosInput,
): DietTotalMacrosInput => ({
  totalCalories: minuend.totalCalories - subtrahend.totalCalories,
  totalProteinsInGrams: minuend.totalProteinsInGrams - subtrahend.totalProteinsInGrams,
  totalCarbohydratesInGrams: minuend.totalCarbohydratesInGrams - subtrahend.totalCarbohydratesInGrams,
  totalFatsInGrams: minuend.totalFatsInGrams - subtrahend.totalFatsInGrams,
  totalFibersInGrams: minuend.totalFibersInGrams - subtrahend.totalFibersInGrams,
  totalAddedSugarsInGrams: minuend.totalAddedSugarsInGrams - subtrahend.totalAddedSugarsInGrams,
  totalSugarsInGrams: minuend.totalSugarsInGrams - subtrahend.totalSugarsInGrams,
})
