import type { DietPreference } from "src/modules/diet/preference/domain/entities/diet-preference.entity";
import type { Profile } from "src/modules/profile/domain/entities/profile.entity";

import type { GetMeOutput } from "../../application/types/me.type";
import type { WorkoutPreference } from "../../domain/entities/workout-preference.entity";

export class GetMeResponseDto implements GetMeOutput {
  readonly user: {
    readonly id: string;
    readonly name: string;
    readonly email: string;
    readonly profile: Profile;
    readonly workoutPreference: WorkoutPreference;
    readonly dietPreference: DietPreference;
  };
}
