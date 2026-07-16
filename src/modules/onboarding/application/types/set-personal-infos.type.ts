import { BiologicalSex } from '../../domain/enums/biological-sexes.enum'
import { FitnessLevel } from '../../domain/enums/fitness-levels.enum'

export interface SetPersonalInfosRequest {
  biologicalSex: BiologicalSex
  birthDate: Date
  heightInCm: number
  weightInKg: number
  targetWeightInKg: number
  timezone: string
  fitnessLevel: FitnessLevel
}

export interface SetPersonalInfosResponse {
  personalInfos: {
    id: string
    birthDate: Date
    heightInCm: number
    weightInKg: number
    targetWeightInKg: number
    timezone: string
    fitnessLevel: FitnessLevel
    biologicalSex: BiologicalSex
  }
}
