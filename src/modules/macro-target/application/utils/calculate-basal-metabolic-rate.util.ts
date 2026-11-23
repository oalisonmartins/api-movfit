import type { BiologicalSex } from "src/modules/profile/domain/enums/biological-sex.enum"
import { ADULT_AGE } from "../../domain/constants/energy-balance.constant"

interface CalculateBasalMetabolicRateInput {
  age: number
  biologicalSex: BiologicalSex
  weightInKg: number
  heightInCm: number
  bodyFatPercentage: number | null
}

/**
 * Metabolismo basal (kcal/dia):
 * - menores de 18 anos: Schofield (10 a 18 anos), já que as fórmulas de adulto não foram validadas para essa faixa;
 * - com % de gordura conhecido: Katch-McArdle (pela massa magra);
 * - sem % de gordura: Mifflin-St Jeor.
 */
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
