import type { GetDietPreferenceResponse } from "../../application/types/get-diet-preference.type"
import { DietPreferenceDto } from "./diet-preference.dto"

export class GetDietPreferenceResponseDto implements GetDietPreferenceResponse {
  dietPreference: DietPreferenceDto
}
