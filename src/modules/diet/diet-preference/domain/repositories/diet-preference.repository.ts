import { CreateDietPreferenceRequest } from "../../application/types/create-diet-preference.type"
import { UpdateDietPreferenceRequest } from "../../application/types/update-diet-preference.types"
import { DietPreference } from "../entities/diet-preference.entity"

export abstract class DietPreferenceRepository {
  abstract findOne(userId: string): Promise<DietPreference | null>
  abstract create(userId: string, data: CreateDietPreferenceRequest): Promise<DietPreference>
  abstract update(userId: string, data: UpdateDietPreferenceRequest): Promise<DietPreference>
}
