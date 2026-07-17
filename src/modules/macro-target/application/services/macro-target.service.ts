import { Injectable } from "@nestjs/common"
import type { DietPreference } from "src/modules/diet/diet-preference/domain/entities/diet-preference.entity"
import type { DietGoal } from "src/modules/diet/domain/enums/diet-goal.enum"
import type { Profile } from "src/modules/profile/domain/entities/profile.entity"
import type { BiologicalSex } from "src/modules/profile/domain/enums/biological-sex.enum"
import type { WorkoutPreference } from "src/modules/workout/workout-preference/domain/entities/workout-preference.entity"

import { MacroTargetRepository } from "../../domain/repositories/macro-target.repository"

interface GetOrCreateMacroTargetOutput {
  macroTarget: {
    id: string
    caloriesInKcal: number
    proteinsInGrams: number
    carbsInGrams: number
    fatsInGrams: number
  }
}

@Injectable()
export class MacroTargetService {
  constructor(private readonly macroTargetRepository: MacroTargetRepository) {}

  async getOrCalculate(
    userId: string,
    profile: Profile,
    dietPreference: DietPreference,
    workoutPreference: WorkoutPreference,
  ): Promise<GetOrCreateMacroTargetOutput> {
    const existentMacroTarget = await this.macroTargetRepository.findOne(userId)

    if (existentMacroTarget) {
      return {
        macroTarget: {
          id: existentMacroTarget.id,
          caloriesInKcal: existentMacroTarget.caloriesInKcal,
          proteinsInGrams: existentMacroTarget.proteinsInGrams,
          carbsInGrams: existentMacroTarget.carbsInGrams,
          fatsInGrams: existentMacroTarget.fatsInGrams,
        },
      }
    }

    const age = this.calculateAge(profile.birthDate)

    const tmb = this.calculateTmb(profile.currentWeightInKg, profile.heightInCm, age, profile.biologicalSex)

    const adjustedTdee = this.calculateTdee(workoutPreference.availableDaysPerWeek, tmb, dietPreference.goal)

    const macros = this.calculateMacros(adjustedTdee, dietPreference.goal)

    const createdMacroTarget = await this.macroTargetRepository.create(userId, {
      caloriesInKcal: macros.caloriesInKcal,
      proteinsInGrams: macros.proteinsInGrams,
      carbsInGrams: macros.carbsInGrams,
      fatsInGrams: macros.fatsInGrams,
    })

    return {
      macroTarget: {
        id: createdMacroTarget.id,
        caloriesInKcal: createdMacroTarget.caloriesInKcal,
        proteinsInGrams: createdMacroTarget.proteinsInGrams,
        carbsInGrams: createdMacroTarget.carbsInGrams,
        fatsInGrams: createdMacroTarget.fatsInGrams,
      },
    }
  }

  private calculateAge(birthDate: Date) {
    const today = new Date()

    today.setUTCHours(0, 0, 0, 0)
    birthDate.setUTCHours(0, 0, 0, 0)

    return today.getUTCFullYear() - birthDate.getUTCFullYear()
  }

  private calculateTmb(currentWeightInKg: number, heightInCm: number, age: number, biologicalSex: BiologicalSex) {
    if (biologicalSex === "MALE") {
      return 10 * currentWeightInKg + 6.25 * heightInCm - 5 * age + 5
    }

    return 10 * currentWeightInKg + 6.25 * heightInCm - 5 * age - 161
  }

  private calculateTdee(availableDaysPerWeek: number, tmb: number, dietGoal: DietGoal) {
    const activityFactor = {
      0: 1.2,
      1: 1.375,
      2: 1.375,
      3: 1.55,
      4: 1.55,
      5: 1.725,
      6: 1.725,
      7: 1.9,
    }

    const goalKcalAdjustment = {
      BULKING: 300,
      CUTTING: -300,
      WEIGHT_LOSS: -500,
      MAINTENANCE: 0,
    }

    const tdee = tmb * activityFactor[availableDaysPerWeek]
    const adjustedTdee = tdee + goalKcalAdjustment[dietGoal]

    return adjustedTdee
  }

  private calculateMacros(adjustedTdee: number, dietGoal: DietGoal) {
    const macrosDistribuition = {
      BULKING: {
        protein: 0.3,
        carb: 0.5,
        fat: 0.2,
      },
      CUTTING: {
        protein: 0.4,
        carb: 0.3,
        fat: 0.3,
      },
      WEIGHT_LOSS: {
        protein: 0.35,
        carb: 0.35,
        fat: 0.3,
      },
      MAINTENANCE: {
        protein: 0.3,
        carb: 0.4,
        fat: 0.3,
      },
    }

    const proteinInKcal = adjustedTdee * macrosDistribuition[dietGoal].protein
    const carbInKcal = adjustedTdee * macrosDistribuition[dietGoal].carb
    const fatInKcal = adjustedTdee * macrosDistribuition[dietGoal].fat

    return {
      caloriesInKcal: Math.round(adjustedTdee),
      proteinsInGrams: Math.round(proteinInKcal / 4),
      carbsInGrams: Math.round(carbInKcal / 4),
      fatsInGrams: Math.round(fatInKcal / 9),
    }
  }
}
