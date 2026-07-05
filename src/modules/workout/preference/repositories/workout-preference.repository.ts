import { WorkoutPreference } from "generated/prisma/client";
import { SetWorkoutPreferencesInput } from "src/modules/onboarding/application/types/set-workout-preferences.type";

export abstract class WorkoutPreferenceRepository {
  abstract findOne(userId: string): Promise<WorkoutPreference | null>;
  abstract create(userId: string, input: SetWorkoutPreferencesInput): Promise<WorkoutPreference>;
}
