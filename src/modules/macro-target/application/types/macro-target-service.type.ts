import { Profile } from "src/modules/profile/domain/entities/profile.entity"
import { BiologicalSex } from "src/modules/profile/domain/enums/biological-sex.enum"
import { Goal } from "src/modules/profile/domain/enums/goal.enum"
import { WorkoutPreference } from "src/modules/workout/workout-preference/domain/entities/workout-preference.entity"

export interface GetOrCalculateMacroTargetInput {
  userId: string
  profile: Profile
  workoutPreference: WorkoutPreference
}

export interface GetOrCalculateMacroTargetOutput {
  macroTarget: {
    id: string
    calories: number
    proteinsInGrams: number
    carbohydratesInGrams: number
    fatsInGrams: number
    fibersInGrams: number
    addedSugarsInGrams: number
    totalSugarsInGrams: number
  }
}

export interface CalculateAgeInput {
  birthDate: Date
}

export interface CalculateTmbInput {
  currentWeightInKg: number
  heightInCm: number
  age: number
  biologicalSex: BiologicalSex
}

export interface CalculateTdeeInput {
  availableDaysPerWeek: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7
  tmb: number
  dietGoal: Goal
}

export interface CalculateMacrosInput {
  adjustedTdee: number
  dietGoal: Goal
  biologicalSex: BiologicalSex
}

export interface CalculateMacrosOutput {
  calories: number
  proteinsInGrams: number
  carbohydratesInGrams: number
  fatsInGrams: number
  addedSugarsInGrams: number
  totalSugarsInGrams: number
  fibersInGrams: number
}

export interface MacrosDistribuition {
  proteins: number
  carbohydrates: number
  fats: number
}
