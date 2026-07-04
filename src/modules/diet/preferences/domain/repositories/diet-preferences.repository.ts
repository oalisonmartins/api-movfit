import { Injectable } from '@nestjs/common'
import { DietPreference } from 'generated/prisma/client'
import { UpdateDietPreferencesInput } from 'src/modules/diet/preferences/application/types/update-diet-preferences.types'
import { SetDietPreferenceInput } from 'src/modules/onboarding/types/set-diets-preference.types'

@Injectable()
export abstract class DietPreferencesRepository {
  abstract create(userId: string, input: SetDietPreferenceInput): Promise<DietPreference>
  abstract findOne(userId: string): Promise<DietPreference | null>
  abstract update(userId: string, input: UpdateDietPreferencesInput): Promise<DietPreference>
}
