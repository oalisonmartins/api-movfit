import { ApiProperty } from "@nestjs/swagger";
import { DietGenerationType, DietGoal } from "generated/prisma/enums";
import { Profile } from "src/modules/profile/domain/entities/profile.entity";
import { WorkoutPreferenceDto } from "src/modules/workout/preference/dtos/workout-preference.dto";

export class DietPreferenceDto {
  readonly id: string;
  readonly goal: DietGoal;
  readonly generationType: DietGenerationType;
  readonly updatedAt: Date;
}

export class MeResponseDTO {
  readonly id: string;
  readonly name: string;
  readonly email: string;
  readonly hasCompletedOnboarding: boolean;
  readonly profile: Profile;
  readonly workoutPreference: WorkoutPreferenceDto;
  readonly dietPreference: DietPreferenceDto;
}
