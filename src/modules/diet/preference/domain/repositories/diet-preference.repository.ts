import type { SetDietPreferencesInput } from "src/modules/onboarding/application/types/set-diet-preferences.type";

import type { UpdateDietPreferenceInput } from "../../application/types/update-diet-preferences.types";
import type { DietPreference } from "../entities/diet-preference.entity";

export abstract class DietPreferenceRepository {
  abstract findOne(userId: string): Promise<DietPreference | null>;
  abstract create(userId: string, input: SetDietPreferencesInput): Promise<DietPreference>;
  abstract update(userId: string, input: UpdateDietPreferenceInput): Promise<DietPreference>;
}
