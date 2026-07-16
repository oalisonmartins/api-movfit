import { FitnessLevel } from 'src/modules/onboarding/domain/enums/fitness-levels.enum'

export type UpdateProfileInput = Partial<{
  heightInCm: number
  weightInKg: number
  targetWeightInKg: number
  fitnessLeveL: FitnessLevel
}>

export type UpdateProfileOutput = {
  profile: {
    id: string
    heightInCm: number
    weightInKg: number
    targetWeightInKg: number
    fitnessLeveL: FitnessLevel
  }
}
