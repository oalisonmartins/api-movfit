import { Injectable } from "@nestjs/common"
import { HydrationDataProvider } from "src/modules/hydration/domain/providers/hydration-data.provider"

@Injectable()
export class HydrationGoalCalculator {
  constructor(private readonly hydrationDataProvider: HydrationDataProvider) {}

  async calculate(userId: string) {
    const { availableDaysPerWeek, availableTimePerDayInSeconds, birthDate, currentWeightInKg } =
      await this.hydrationDataProvider.get(userId)

    const basalHydration = this.calculateBasalHydration(currentWeightInKg, birthDate)

    const exerciseHydration = this.calculateExerciseHydration(availableDaysPerWeek, availableTimePerDayInSeconds)

    return Math.round(basalHydration + exerciseHydration)
  }

  private calculateAge(birthDate: Date) {
    const today = new Date()

    today.setUTCHours(0, 0, 0, 0)
    birthDate.setUTCHours(0, 0, 0, 0)

    return today.getUTCFullYear() - birthDate.getUTCFullYear()
  }

  private calculateBasalHydration(weightInKg: number, birthDate: Date) {
    const age = this.calculateAge(birthDate)

    const mlPerKg = age >= 55 ? 30 : 35

    return weightInKg * mlPerKg
  }

  private calculateExerciseHydration(availableDaysPerWeek: number, availableTimePerDayInSeconds: number) {
    const minutesPerDay = (availableDaysPerWeek * availableTimePerDayInSeconds) / 60 / 7

    const hydrationPerMinute = 600 / 60

    return minutesPerDay * hydrationPerMinute
  }
}
