import { DietGoal } from '../../../diet/domain/enums/diet-goal.enum'
import { GenerationType } from '../../../diet/domain/enums/generation-type.enum'

export interface SetDietPreferencesRequest {
  goal: DietGoal
  generationType: GenerationType
}

export interface SetDietPreferencesResponse {
  dietPreferences: {
    id: string
    dietGoal: DietGoal
    generationType: GenerationType
  }
}
