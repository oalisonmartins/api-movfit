import { CreateDietPreferencesRequest } from "../../application/types/create-diet-preferences.type"
import { UpdateDietPreferenceRequest } from "../../application/types/update-diet-preferences.types"
import { DietPreference } from "../entities/diet-preference.entity"

export abstract class DietPreferenceRepository {
  abstract findOne(userId: string): Promise<DietPreference | null>
  abstract create(userId: string, data: CreateDietPreferencesRequest): Promise<DietPreference>
  abstract update(userId: string, data: UpdateDietPreferenceRequest): Promise<DietPreference>
}
