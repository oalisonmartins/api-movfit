import { DietPreference } from "generated/prisma/client";
import { UpdateDietPreferencesInput } from "src/modules/diet/preferences/application/types/update-diet-preferences.types";
import { SetDietPreferencesInput } from "src/modules/onboarding/application/types/set-diet-preferences.type";

export abstract class DietPreferenceRepository {
  abstract create(userId: string, input: SetDietPreferencesInput): Promise<DietPreference>;
  abstract findOne(userId: string): Promise<DietPreference | null>;
  abstract update(userId: string, input: UpdateDietPreferencesInput): Promise<DietPreference>;
}
