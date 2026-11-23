const OBESITY_BODY_MASS_INDEX = 30
const REFERENCE_BODY_MASS_INDEX = 25
const EXCESS_WEIGHT_FACTOR = 0.4

interface CalculateReferenceBodyWeightInput {
  weightInKg: number
  heightInCm: number
}

/**
 * Peso usado em metas por kg (proteína, água). Com IMC acima de 30, usa o peso ajustado
 * (peso de referência com IMC 25 + 40% do excedente), para não superestimar a meta pela gordura corporal.
 */
export const calculateReferenceBodyWeight = ({ weightInKg, heightInCm }: CalculateReferenceBodyWeightInput): number => {
  const heightInMeters = heightInCm / 100
  const bodyMassIndex = weightInKg / heightInMeters ** 2

  if (bodyMassIndex <= OBESITY_BODY_MASS_INDEX) {
    return weightInKg
  }

  const idealWeightInKg = REFERENCE_BODY_MASS_INDEX * heightInMeters ** 2

  return idealWeightInKg + EXCESS_WEIGHT_FACTOR * (weightInKg - idealWeightInKg)
}
