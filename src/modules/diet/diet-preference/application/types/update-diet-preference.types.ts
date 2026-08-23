import { DietPreferenceHttpOutput } from "../../http/presenters/diet-preference.presenter"
import { CreateDietPreferenceInput } from "./create-diet-preference.type"

export interface UpdateDietPreferenceInput extends Partial<CreateDietPreferenceInput> {}

export interface UpdateDietPreferenceOutput {
  dietPreference: DietPreferenceHttpOutput
}
