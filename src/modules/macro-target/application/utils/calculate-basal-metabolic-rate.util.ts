import type { BiologicalSex } from "src/modules/profile/domain/enums/biological-sex.enum"
import { ADULT_AGE } from "../../domain/constants/energy-balance.constant"

interface CalculateBasalMetabolicRateInput {
  age: number
  biologicalSex: BiologicalSex
  weightInKg: number
  heightInCm: number
  bodyFatPercentage: number | null
}

export const calculateBasalMetabolicRate = ({
  age,
  biologicalSex,
  weightInKg,
  heightInCm,
  bodyFatPercentage,
}: CalculateBasalMetabolicRateInput): number => {
  if (age < ADULT_AGE) {
    return biologicalSex === "MALE" ? 17.686 * weightInKg + 658.2 : 13.384 * weightInKg + 692.6
  }

  if (bodyFatPercentage !== null) {
    const leanMassInKg = weightInKg * (1 - bodyFatPercentage / 100)

    return 370 + 21.6 * leanMassInKg
  }

  const mifflinStJeor = 10 * weightInKg + 6.25 * heightInCm - 5 * age

  return biologicalSex === "MALE" ? mifflinStJeor + 5 : mifflinStJeor - 161
}
