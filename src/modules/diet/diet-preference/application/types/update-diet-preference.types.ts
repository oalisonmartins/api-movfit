import { DietPreferenceHttpResponse } from "../../http/presenters/diet-preference.presenter"
import { CreateDietPreferenceRequest } from "./create-diet-preference.type"

export interface UpdateDietPreferenceRequest extends Partial<CreateDietPreferenceRequest> {}

export interface UpdateDietPreferenceResponse {
  dietPreference: DietPreferenceHttpResponse
}
