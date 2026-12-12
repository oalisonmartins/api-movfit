import { roundToDecimals } from "src/shared/utils/round-to-decimals.util"
import type { DayStatus } from "../../application/types/day-status.type"
import type { MealFit } from "../../application/types/meal-portion-plan.type"
import type { MealStatus } from "../../application/types/meal-status.type"
import type { NutrientEvaluation } from "../../application/types/nutrient-evaluation.type"
import type { PlannerNutrients } from "../../application/types/planner-nutrients.type"
import type { MealFitStatus } from "../../domain/enums/meal-fit-status.enum"
import type { MealGuidance } from "../../domain/enums/meal-guidance.enum"
import type { MealIssue } from "../../domain/enums/meal-issue.enum"
import type { NutrientStatus } from "../../domain/enums/nutrient-status.enum"

export interface PlannerNutrientsHttpOutput {
  calories: number
  proteinsInGrams: number
  carbohydratesInGrams: number
  fatsInGrams: number
  fibersInGrams: number
}

export interface NutrientEvaluationHttpOutput {
  target: number
  total: number
  remaining: number
  status: NutrientStatus
  progress: number
}

export interface MacroEvaluationsHttpOutput {
  proteinsInGrams: NutrientEvaluationHttpOutput
  carbohydratesInGrams: NutrientEvaluationHttpOutput
  fatsInGrams: NutrientEvaluationHttpOutput
}

export interface MealFitHttpOutput {
  status: MealFitStatus
  deviation: PlannerNutrientsHttpOutput
}

export interface MealStatusHttpOutput {
  isOnTarget: boolean
  calories: NutrientEvaluationHttpOutput
  macros: MacroEvaluationsHttpOutput
  issue: MealIssue | null
  guidance: MealGuidance | null
}

export interface DayStatusHttpOutput {
  calories: NutrientEvaluationHttpOutput
  macros: MacroEvaluationsHttpOutput
}

export class PlannerNutritionPresenter {
  private static toNutrientEvaluationHttp(
    evaluation: NutrientEvaluation,
    decimals: number,
  ): NutrientEvaluationHttpOutput {
    return {
      target: roundToDecimals({ value: evaluation.target, decimals }),
      total: roundToDecimals({ value: evaluation.total, decimals }),
      remaining: roundToDecimals({ value: evaluation.remaining, decimals }),
      status: evaluation.status,
      progress: roundToDecimals({ value: evaluation.progress, decimals: 3 }),
    }
  }

  private static toMacroEvaluationsHttp(macros: MealStatus["macros"]): MacroEvaluationsHttpOutput {
    return {
      proteinsInGrams: PlannerNutritionPresenter.toNutrientEvaluationHttp(macros.proteinsInGrams, 1),
      carbohydratesInGrams: PlannerNutritionPresenter.toNutrientEvaluationHttp(macros.carbohydratesInGrams, 1),
      fatsInGrams: PlannerNutritionPresenter.toNutrientEvaluationHttp(macros.fatsInGrams, 1),
    }
  }

  static toNutrientsHttp(nutrients: PlannerNutrients): PlannerNutrientsHttpOutput {
    return {
      calories: roundToDecimals({ value: nutrients.calories, decimals: 0 }),
      proteinsInGrams: roundToDecimals({ value: nutrients.proteinsInGrams, decimals: 1 }),
      carbohydratesInGrams: roundToDecimals({ value: nutrients.carbohydratesInGrams, decimals: 1 }),
      fatsInGrams: roundToDecimals({ value: nutrients.fatsInGrams, decimals: 1 }),
      fibersInGrams: roundToDecimals({ value: nutrients.fibersInGrams, decimals: 1 }),
    }
  }

  static toFitHttp(fit: MealFit): MealFitHttpOutput {
    return {
      status: fit.status,
      deviation: {
        calories: roundToDecimals({ value: fit.deviation.calories, decimals: 3 }),
        proteinsInGrams: roundToDecimals({ value: fit.deviation.proteinsInGrams, decimals: 3 }),
        carbohydratesInGrams: roundToDecimals({ value: fit.deviation.carbohydratesInGrams, decimals: 3 }),
        fatsInGrams: roundToDecimals({ value: fit.deviation.fatsInGrams, decimals: 3 }),
        fibersInGrams: roundToDecimals({ value: fit.deviation.fibersInGrams, decimals: 3 }),
      },
    }
  }

  static toMealStatusHttp(status: MealStatus): MealStatusHttpOutput {
    return {
      isOnTarget: status.isOnTarget,
      calories: PlannerNutritionPresenter.toNutrientEvaluationHttp(status.calories, 0),
      macros: PlannerNutritionPresenter.toMacroEvaluationsHttp(status.macros),
      issue: status.issue,
      guidance: status.guidance,
    }
  }

  static toDayStatusHttp(status: DayStatus): DayStatusHttpOutput {
    return {
      calories: PlannerNutritionPresenter.toNutrientEvaluationHttp(status.calories, 0),
      macros: PlannerNutritionPresenter.toMacroEvaluationsHttp(status.macros),
    }
  }
}
