import { Injectable } from "@nestjs/common"
import { ageCalculator } from "src/shared/utils/age-calculator.util"
import { GetHydrationDataUseCase } from "../use-cases/get-hydration-data.use-case"

@Injectable()
export class HydrationGoalCalculator {
  constructor(private readonly getHydrationDataUseCase: GetHydrationDataUseCase) {}

  async calculate() {
    const { profile, workoutPreference } = await this.getHydrationDataUseCase.execute()

    const basalHydration = this.calculateBasalHydration(profile.currentWeightInKg, profile.birthDate)

    const exerciseHydration = this.calculateExerciseHydration(
      workoutPreference.availableDaysPerWeek,
      workoutPreference.availableTimePerDayInSeconds,
    )

    return Math.round(basalHydration + exerciseHydration)
  }

  private calculateBasalHydration(weightInKg: number, birthDate: Date) {
    const age = ageCalculator({ birthDate })

    const mlPerKg = age >= 55 ? 30 : 35

    return weightInKg * mlPerKg
  }

  private calculateExerciseHydration(availableDaysPerWeek: number, availableTimePerDayInSeconds: number) {
    const minutesPerDay = (availableDaysPerWeek * availableTimePerDayInSeconds) / 60 / 7

    const hydrationPerMinute = 600 / 60

    return minutesPerDay * hydrationPerMinute
  }
}
