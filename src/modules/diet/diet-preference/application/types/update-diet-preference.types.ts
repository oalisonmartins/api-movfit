import { DietPreference } from "../../domain/entities/diet-preference.entity"
import { CreateDietPreferenceInput } from "./create-diet-preference.type"

export interface UpdateDietPreferenceInput extends Partial<CreateDietPreferenceInput> {}

export interface UpdateDietPreferenceOutput {
  dietPreference: DietPreference
}
