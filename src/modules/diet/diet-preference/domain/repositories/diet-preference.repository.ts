import type { SetDietPreferencesRequest } from "src/modules/onboarding/application/types/set-diet-preferences.type"

import type { UpdateDietPreferenceRequest } from "../../application/types/update-diet-preferences.types"
import type { DietPreference } from "../entities/diet-preference.entity"

export abstract class DietPreferenceRepository {
  abstract findOne(userId: string): Promise<DietPreference | null>
  abstract create(userId: string, data: SetDietPreferencesRequest): Promise<DietPreference>
  abstract update(userId: string, data: UpdateDietPreferenceRequest): Promise<DietPreference>
}
