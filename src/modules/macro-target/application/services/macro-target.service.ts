import { Injectable } from "@nestjs/common"
import { subDays } from "date-fns"
import { ageCalculator } from "src/shared/utils/age-calculator.util"
import { getTodayInTimezone } from "src/shared/utils/get-today-in-timezone.util"
import { DEFAULT_MACRO_TARGET_SETTINGS } from "../../domain/constants/default-macro-target-settings.constant"
import {
  BODY_MEASUREMENTS_WINDOW_IN_DAYS,
  STEPS_WINDOW_IN_DAYS,
} from "../../domain/constants/macro-target-context.constant"
import type { MacroTarget } from "../../domain/entities/macro-target.entity"
import { MacroTargetRepository } from "../../domain/repositories/macro-target.repository"
import { MacroTargetContextRepository } from "../../domain/repositories/macro-target-context.repository"
import type { MacroTargetCalculation } from "../types/macro-target-calculation.type"
import type {
  CalculateMacroTargetForUserInput,
  GetOrCalculateMacroTargetInput,
  GetOrCalculateMacroTargetOutput,
  MacroTargetForUser,
  StoredMacroTarget,
} from "../types/macro-target-service.type"
import { buildMacroTargetCalculationInput } from "../utils/build-macro-target-calculation-input.util"
import { calculateMacroTarget } from "../utils/calculate-macro-target.util"
import { resolveMacroTargetConfidence } from "../utils/resolve-macro-target-confidence.util"

const STORED_FIELDS = [
  "calories",
  "proteinsInGrams",
  "carbohydratesInGrams",
  "fatsInGrams",
  "fibersInGrams",
  "addedSugarsInGrams",
  "totalSugarsInGrams",
  "trainingDayCalorieDelta",
  "restDayCalorieDelta",
] as const

@Injectable()
export class MacroTargetService {
  constructor(
    private readonly macroTargetRepository: MacroTargetRepository,
    private readonly macroTargetContextRepository: MacroTargetContextRepository,
  ) {}

  /**
   * A meta é sempre recalculada com os dados atuais (perfil, treino, dados opcionais e calibração aceita) e só é
   * gravada quando muda. A calibração pela evolução nunca muda aqui: só quando a pessoa aceita uma sugestão.
   */
  async getOrCalculate(input: GetOrCalculateMacroTargetInput): Promise<GetOrCalculateMacroTargetOutput> {
    const macroTargetForUser = await this.calculateForUser(input)
    const { calculation } = macroTargetForUser

    const existentMacroTarget = await this.macroTargetRepository.findOne({ userId: input.userId })

    if (existentMacroTarget && this.hasSameValues(existentMacroTarget, calculation)) {
      return { ...macroTargetForUser, macroTarget: this.toOutput(existentMacroTarget) }
    }

    const savedMacroTarget = await this.macroTargetRepository.upsert({
      userId: input.userId,
      calories: calculation.calories,
      proteinsInGrams: calculation.proteinsInGrams,
      carbohydratesInGrams: calculation.carbohydratesInGrams,
      fatsInGrams: calculation.fatsInGrams,
      fibersInGrams: calculation.fibersInGrams,
      addedSugarsInGrams: calculation.addedSugarsInGrams,
      totalSugarsInGrams: calculation.totalSugarsInGrams,
      trainingDayCalorieDelta: calculation.trainingDayCalorieDelta,
      restDayCalorieDelta: calculation.restDayCalorieDelta,
    })

    return { ...macroTargetForUser, macroTarget: this.toOutput(savedMacroTarget) }
  }

  /** Calcula sem gravar; com `calibrationAdjustmentInKcal`, simula a meta com outra calibração. */
  async calculateForUser({
    userId,
    profile,
    workoutPreference,
    calibrationAdjustmentInKcal,
  }: CalculateMacroTargetForUserInput): Promise<MacroTargetForUser> {
    const today = getTodayInTimezone(profile.timezone)

    const context = await this.macroTargetContextRepository.findContext({
      userId,
      measurementsSince: subDays(today, BODY_MEASUREMENTS_WINDOW_IN_DAYS),
      stepsSince: subDays(today, STEPS_WINDOW_IN_DAYS),
    })

    const settings = context.settings ?? { userId, ...DEFAULT_MACRO_TARGET_SETTINGS }

    const { calculationInput, hasBodyFatPercentage, hasDailySteps } = buildMacroTargetCalculationInput({
      profile,
      workoutPreference,
      context,
      settings: {
        ...settings,
        calibrationAdjustmentInKcal: calibrationAdjustmentInKcal ?? settings.calibrationAdjustmentInKcal,
      },
      today,
      age: ageCalculator({ birthDate: profile.birthDate }),
    })

    return {
      calculation: calculateMacroTarget(calculationInput),
      confidence: resolveMacroTargetConfidence({
        hasBodyFatPercentage,
        hasDailySteps,
        hasTrainingStyle: workoutPreference.trainingStyle !== null,
        hasWeightChangePace: profile.weightChangePace !== null || profile.targetDate !== null,
        isCalibrated: settings.calibratedAt !== null,
      }),
      settings,
    }
  }

  private hasSameValues(macroTarget: MacroTarget, calculation: MacroTargetCalculation): boolean {
    return STORED_FIELDS.every(field => macroTarget[field] === calculation[field])
  }

  private toOutput(macroTarget: MacroTarget): StoredMacroTarget {
    return {
      id: macroTarget.id,
      calories: macroTarget.calories,
      proteinsInGrams: macroTarget.proteinsInGrams,
      carbohydratesInGrams: macroTarget.carbohydratesInGrams,
      fatsInGrams: macroTarget.fatsInGrams,
      fibersInGrams: macroTarget.fibersInGrams,
      addedSugarsInGrams: macroTarget.addedSugarsInGrams,
      totalSugarsInGrams: macroTarget.totalSugarsInGrams,
      trainingDayCalorieDelta: macroTarget.trainingDayCalorieDelta,
      restDayCalorieDelta: macroTarget.restDayCalorieDelta,
    }
  }
}
