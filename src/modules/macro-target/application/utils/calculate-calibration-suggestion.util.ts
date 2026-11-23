import {
  CALIBRATION_MAX_STEP_IN_KCAL,
  CALIBRATION_MAX_STEP_RATIO,
  CALIBRATION_MIN_CHANGE_IN_KCAL,
  CALIBRATION_MIN_CHANGE_RATIO,
} from "../../domain/constants/calibration.constant"
import { DAYS_PER_WEEK, KCAL_PER_KG_OF_BODY_WEIGHT } from "../../domain/constants/energy-balance.constant"
import type { CalculateCalibrationSuggestionInput, CalibrationSuggestion } from "../types/calibration-suggestion.type"

const KCAL_PER_DAY_PER_WEEKLY_KG = KCAL_PER_KG_OF_BODY_WEIGHT / DAYS_PER_WEEK
const ADJUSTMENT_ROUNDING_IN_KCAL = 10

/**
 * Ajuste da manutenção sugerido pela evolução real:
 * - com alimentação registrada (`INTAKE_BALANCE`): gasto real = média ingerida − variação do peso em kcal;
 * - só com o peso (`WEIGHT_TREND`): a diferença entre o ritmo real e o esperado vira kcal por dia.
 * A mudança é limitada por passo e só é sugerida quando passa do mínimo relevante; senão, devolve `null`.
 */
export const calculateCalibrationSuggestion = (
  input: CalculateCalibrationSuggestionInput,
): CalibrationSuggestion | null => {
  const expectedWeeklyWeightChangeInKg = (input.currentCalories - input.maintenanceInKcal) / KCAL_PER_DAY_PER_WEEKLY_KG

  const method = input.averageDailyIntakeInKcal === null ? "WEIGHT_TREND" : "INTAKE_BALANCE"

  const impliedAdjustment =
    input.averageDailyIntakeInKcal === null
      ? input.currentAdjustmentInKcal -
        (input.observedWeeklyWeightChangeInKg - expectedWeeklyWeightChangeInKg) * KCAL_PER_DAY_PER_WEEKLY_KG
      : input.averageDailyIntakeInKcal -
        input.observedWeeklyWeightChangeInKg * KCAL_PER_DAY_PER_WEEKLY_KG -
        input.formulaMaintenanceInKcal

  const gap = impliedAdjustment - input.currentAdjustmentInKcal
  const minChange = Math.max(CALIBRATION_MIN_CHANGE_IN_KCAL, input.maintenanceInKcal * CALIBRATION_MIN_CHANGE_RATIO)

  if (Math.abs(gap) < minChange) {
    return null
  }

  const maxStep = Math.min(CALIBRATION_MAX_STEP_IN_KCAL, input.maintenanceInKcal * CALIBRATION_MAX_STEP_RATIO)
  const step = Math.sign(gap) * Math.min(Math.abs(gap), maxStep)
  const suggestedAdjustmentInKcal =
    Math.round((input.currentAdjustmentInKcal + step) / ADJUSTMENT_ROUNDING_IN_KCAL) * ADJUSTMENT_ROUNDING_IN_KCAL

  return {
    method,
    suggestedAdjustmentInKcal,
    expectedWeeklyWeightChangeInKg: Math.round(expectedWeeklyWeightChangeInKg * 1000) / 1000,
  }
}
