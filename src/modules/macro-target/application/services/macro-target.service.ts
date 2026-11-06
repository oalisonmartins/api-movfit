import { Injectable } from "@nestjs/common"
import type { MacroTarget } from "generated/prisma/client"
import type { Goal } from "src/modules/profile/domain/enums/goal.enum"
import { ageCalculator } from "src/shared/utils/age-calculator.util"
import { MacroTargetRepository } from "../../domain/repositories/macro-target.repository"
import {
  CalculateMacrosInput,
  CalculateMacrosOutput,
  CalculateTdeeInput,
  CalculateTmbInput,
  GetOrCalculateMacroTargetInput,
  GetOrCalculateMacroTargetOutput,
  MacrosDistribuition,
} from "../types/macro-target-service.type"

@Injectable()
export class MacroTargetService {
  constructor(private readonly macroTargetRepository: MacroTargetRepository) {}

  async getOrCalculate(input: GetOrCalculateMacroTargetInput): Promise<GetOrCalculateMacroTargetOutput> {
    const age = ageCalculator({
      birthDate: input.profile.birthDate,
    })

    const tmb = this.calculateTmb({
      currentWeightInKg: input.profile.currentWeightInKg,
      heightInCm: input.profile.heightInCm,
      age,
      biologicalSex: input.profile.biologicalSex,
    })

    const adjustedTdee = this.calculateTdee({
      availableDaysPerWeek: input.workoutPreference.availableDaysPerWeek,
      tmb,
      dietGoal: input.profile.goal,
    })

    const macros = this.calculateMacros({
      adjustedTdee,
      dietGoal: input.profile.goal,
      biologicalSex: input.profile.biologicalSex,
    })

    // A meta é sempre recalculada com os dados atuais (peso, objetivo, idade, dias de treino...)
    // e só é gravada quando muda.
    const existentMacroTarget = await this.macroTargetRepository.findOne({
      userId: input.userId,
    })

    if (existentMacroTarget && this.hasSameMacros(existentMacroTarget, macros)) {
      return {
        macroTarget: this.toOutput(existentMacroTarget),
      }
    }

    const savedMacroTarget = await this.macroTargetRepository.upsert({
      userId: input.userId,
      ...macros,
    })

    return { macroTarget: this.toOutput(savedMacroTarget) }
  }

  private hasSameMacros(macroTarget: MacroTarget, macros: CalculateMacrosOutput): boolean {
    return (
      macroTarget.calories === macros.calories &&
      macroTarget.proteinsInGrams === macros.proteinsInGrams &&
      macroTarget.carbohydratesInGrams === macros.carbohydratesInGrams &&
      macroTarget.fatsInGrams === macros.fatsInGrams &&
      macroTarget.fibersInGrams === macros.fibersInGrams &&
      macroTarget.addedSugarsInGrams === macros.addedSugarsInGrams &&
      macroTarget.totalSugarsInGrams === macros.totalSugarsInGrams
    )
  }

  private toOutput(macroTarget: MacroTarget): GetOrCalculateMacroTargetOutput["macroTarget"] {
    return {
      id: macroTarget.id,
      calories: macroTarget.calories,
      proteinsInGrams: macroTarget.proteinsInGrams,
      carbohydratesInGrams: macroTarget.carbohydratesInGrams,
      fatsInGrams: macroTarget.fatsInGrams,
      fibersInGrams: macroTarget.fibersInGrams,
      addedSugarsInGrams: macroTarget.addedSugarsInGrams,
      totalSugarsInGrams: macroTarget.totalSugarsInGrams,
    }
  }

  private calculateTmb({ currentWeightInKg, heightInCm, age, biologicalSex }: CalculateTmbInput): number {
    if (biologicalSex === "MALE") return 10 * currentWeightInKg + 6.25 * heightInCm - 5 * age + 5

    return 10 * currentWeightInKg + 6.25 * heightInCm - 5 * age - 161
  }

  private calculateTdee({ availableDaysPerWeek, tmb, dietGoal }: CalculateTdeeInput): number {
    const activityFactor: Record<typeof availableDaysPerWeek, number> = {
      0: 1.2,
      1: 1.375,
      2: 1.375,
      3: 1.55,
      4: 1.55,
      5: 1.725,
      6: 1.725,
      7: 1.9,
    }

    const goalKcalAdjustment: Record<Goal, number> = {
      GAIN_MUSCLE: 300,
      LOSE_FAT: -500,
      RECOMPOSITION: -200,
      MAINTENANCE: 0,
    }

    const tdee = tmb * activityFactor[availableDaysPerWeek]
    const adjustedTdee = tdee + goalKcalAdjustment[dietGoal]

    return adjustedTdee
  }

  private calculateMacros({ adjustedTdee, dietGoal, biologicalSex }: CalculateMacrosInput): CalculateMacrosOutput {
    const SUGAR_PERCENTAGE_OF_CALORIES = 0.15

    const macrosDistribuition: Record<Goal, MacrosDistribuition> = {
      GAIN_MUSCLE: {
        proteins: 0.3,
        carbohydrates: 0.5,
        fats: 0.2,
      },
      LOSE_FAT: {
        proteins: 0.4,
        carbohydrates: 0.3,
        fats: 0.3,
      },
      RECOMPOSITION: {
        proteins: 0.4,
        carbohydrates: 0.35,
        fats: 0.25,
      },
      MAINTENANCE: {
        proteins: 0.3,
        carbohydrates: 0.4,
        fats: 0.3,
      },
    }

    const proteinsInKcal = adjustedTdee * macrosDistribuition[dietGoal].proteins
    const carbohydratesInKcal = adjustedTdee * macrosDistribuition[dietGoal].carbohydrates
    const fatsInKcal = adjustedTdee * macrosDistribuition[dietGoal].fats
    const sugarsInKcal = adjustedTdee * SUGAR_PERCENTAGE_OF_CALORIES

    const sugarsInGrams = Math.round(sugarsInKcal / 4)

    return {
      calories: Math.round(adjustedTdee),
      proteinsInGrams: Math.round(proteinsInKcal / 4),
      carbohydratesInGrams: Math.round(carbohydratesInKcal / 4),
      fatsInGrams: Math.round(fatsInKcal / 9),
      addedSugarsInGrams: sugarsInGrams,
      totalSugarsInGrams: sugarsInGrams,
      fibersInGrams: biologicalSex === "MALE" ? 38 : 25,
    }
  }
}
