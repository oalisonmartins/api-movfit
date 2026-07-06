import type { GetDietPreferenceOutput } from "../../application/types/get-diet-preferences.type";
import type { DietPreference } from "../../domain/entities/diet-preference.entity";

export class GetDietPreferenceResponseDto implements GetDietPreferenceOutput {
  readonly dietPreferences: DietPreference;
}
