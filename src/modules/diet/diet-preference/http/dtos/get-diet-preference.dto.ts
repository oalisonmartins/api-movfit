import type { GetDietPreferenceResponse } from "../../application/types/get-diet-preferences.type"
import type { DietPreference } from "../../domain/entities/diet-preference.entity"

export class GetDietPreferenceResponseDto implements GetDietPreferenceResponse {
  dietPreferences: DietPreference
}
