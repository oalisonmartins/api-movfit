import type { CreateDietPreferenceInput } from "../../application/types/create-diet-preference.type"
import type { UpdateDietPreferenceInput } from "../../application/types/update-diet-preference.type"
import type { DietPreference } from "../entities/diet-preference.entity"

export abstract class DietPreferenceRepository {
  abstract findOne(userId: string): Promise<DietPreference | null>
  abstract create(userId: string, input: CreateDietPreferenceInput): Promise<DietPreference>
  abstract update(userId: string, input: UpdateDietPreferenceInput): Promise<DietPreference>
}
