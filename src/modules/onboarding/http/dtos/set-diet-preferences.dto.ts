import { IsEnum } from 'class-validator'
import { DIET_GOALS, type DietGoal } from '../../../diet/domain/enums/diet-goal.enum'
import { GENERATION_TYPES, type GenerationType } from '../../../diet/domain/enums/generation-type.enum'
import {
  SetDietPreferencesRequest,
  SetDietPreferencesResponse,
} from '../../application/types/set-diet-preferences.type'

export class SetDietPreferencesRequestDto implements SetDietPreferencesRequest {
  @IsEnum(DIET_GOALS)
  goal: DietGoal

  @IsEnum(GENERATION_TYPES)
  generationType: GenerationType
}

export class SetDietPreferencesResponseDto implements SetDietPreferencesResponse {
  dietPreferences: {
    id: string
    dietGoal: DietGoal
    generationType: GenerationType
  }
}
