import type { DietPreference } from "src/modules/diet/preference/domain/entities/diet-preference.entity";
import type { Profile } from "src/modules/profile/domain/entities/profile.entity";

import type { WorkoutPreference } from "../../../workout/workout-preference/domain/entities/workout-preference.entity";
import type { GetMeOutput } from "../../application/types/me.type";

export class GetMeResponseDto implements GetMeOutput {
  readonly user: {
    readonly id: string;
    readonly name: string;
    readonly email: string;
    readonly profile: Profile;
    readonly workoutPreferences: WorkoutPreference;
    readonly dietPreferences: DietPreference;
  };
}
