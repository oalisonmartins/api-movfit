import { Injectable } from "@nestjs/common"
import type { DietGoal } from "src/modules/diet/domain/enums/diet-goal.enum"
import { MacroTargetRepository } from "../../domain/repositories/macro-target.repository"
import {
  CalculateAgeInput,
  CalculateMacrosInput,
  CalculateMacrosOutput,
  CalculateTdeeInput,
  CalculateTmbInput,
  GetOrCalculateMacroTargetInput,
  GetOrCalculateMacroTargetOutput,
  MacrosDistribuition,
} from "../../domain/types/macro-target-service.type"

@Injectable()
export class MacroTargetService {
  constructor(private readonly macroTargetRepository: MacroTargetRepository) {}

  async getOrCalculate({
    userId,
    profile,
    dietPreference,
    workoutPreference,
  }: GetOrCalculateMacroTargetInput): Promise<GetOrCalculateMacroTargetOutput> {
    const existentMacroTarget = await this.macroTargetRepository.findOne(userId)

    if (existentMacroTarget) {
      return {
        macroTarget: {
          id: existentMacroTarget.id,
          calories: existentMacroTarget.calories,
          proteinsInGrams: existentMacroTarget.proteinsInGrams,
          carbohydratesInGrams: existentMacroTarget.carbohydratesInGrams,
          fatsInGrams: existentMacroTarget.fatsInGrams,
          fibersInGrams: existentMacroTarget.fibersInGrams,
          addedSugarsInGrams: existentMacroTarget.addedSugarsInGrams,
          totalSugarsInGrams: existentMacroTarget.totalSugarsInGrams,
        },
      }
    }

    const age = this.calculateAge({ birthDate: profile.birthDate })

    const tmb = this.calculateTmb({
      currentWeightInKg: profile.currentWeightInKg,
      heightInCm: profile.heightInCm,
      age,
      biologicalSex: profile.biologicalSex,
    })

    const adjustedTdee = this.calculateTdee({
      availableDaysPerWeek: workoutPreference.availableDaysPerWeek,
      tmb,
      dietGoal: dietPreference.goal,
    })

    const macros = this.calculateMacros({
      adjustedTdee,
      dietGoal: dietPreference.goal,
      biologicalSex: profile.biologicalSex,
    })

    const createdMacroTarget = await this.macroTargetRepository.create(userId, {
      calories: macros.calories,
      proteinsInGrams: macros.proteinsInGrams,
      carbohydratesInGrams: macros.carbohydratesInGrams,
      fatsInGrams: macros.fatsInGrams,
      addedSugarsInGrams: macros.addedSugarsInGrams,
      fibersInGrams: macros.fibersInGrams,
      totalSugarsInGrams: macros.totalSugarsInGrams,
    })

    return {
      macroTarget: {
        id: createdMacroTarget.id,
        calories: createdMacroTarget.calories,
        proteinsInGrams: createdMacroTarget.proteinsInGrams,
        carbohydratesInGrams: createdMacroTarget.carbohydratesInGrams,
        fatsInGrams: createdMacroTarget.fatsInGrams,
        fibersInGrams: createdMacroTarget.fibersInGrams,
        addedSugarsInGrams: createdMacroTarget.addedSugarsInGrams,
        totalSugarsInGrams: createdMacroTarget.totalSugarsInGrams,
      },
    }
  }

  private calculateAge({ birthDate }: CalculateAgeInput): number {
    const today = new Date()
    let age = today.getUTCFullYear() - birthDate.getUTCFullYear()

    const hasHadBirthdayThisYear =
      today.getUTCMonth() > birthDate.getUTCMonth() ||
      (today.getUTCMonth() === birthDate.getUTCMonth() && today.getUTCDate() >= birthDate.getUTCDate())

    if (!hasHadBirthdayThisYear) age--

    return age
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

    const goalKcalAdjustment: Record<DietGoal, number> = {
      BULKING: 300,
      CUTTING: -300,
      WEIGHT_LOSS: -500,
      MAINTENANCE: 0,
    }

    const tdee = tmb * activityFactor[availableDaysPerWeek]
    const adjustedTdee = tdee + goalKcalAdjustment[dietGoal]

    return adjustedTdee
  }

  private calculateMacros({ adjustedTdee, dietGoal, biologicalSex }: CalculateMacrosInput): CalculateMacrosOutput {
    const SUGAR_PERCENTAGE_OF_CALORIES = 0.15

    const macrosDistribuition: Record<DietGoal, MacrosDistribuition> = {
      BULKING: {
        proteins: 0.3,
        carbohydrates: 0.5,
        fats: 0.2,
      },
      CUTTING: {
        proteins: 0.4,
        carbohydrates: 0.3,
        fats: 0.3,
      },
      WEIGHT_LOSS: {
        proteins: 0.35,
        carbohydrates: 0.35,
        fats: 0.3,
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
