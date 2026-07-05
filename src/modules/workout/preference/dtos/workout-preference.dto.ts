import { EmphasizedMuscle } from "src/modules/onboarding/domain/enums/emphasized-muscle.enum";

export class WorkoutPreferenceDto {
  readonly id: string;
  readonly availableDaysPerWeek: number;
  readonly availableTimePerDayInSeconds: number;
  readonly emphasizedMuscles: EmphasizedMuscle[];
  readonly createdAt?: Date;
  readonly updatedAt?: Date;
}
