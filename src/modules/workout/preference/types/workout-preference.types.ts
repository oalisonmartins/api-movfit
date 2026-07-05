import { EmphasizedMuscle } from "src/modules/onboarding/domain/enums/emphasized-muscle.enum";

export type WorkoutPreference = {
  id: string;
  availableDaysPerWeek: number;
  availableTimePerDayInSeconds: number;
  emphasizedMuscles: EmphasizedMuscle[];
  createdAt?: Date;
  updatedAt?: Date;
};
