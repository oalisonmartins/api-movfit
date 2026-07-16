import type { DietGoal } from "src/modules/diet/domain/enums/diet-goal.enum";
import type { GenerationType } from "src/modules/diet/domain/enums/generation-type.enum";
import type { BiologicalSex } from "src/modules/onboarding/domain/enums/biological-sex.enum";
import type { EmphasizedMuscle } from "src/modules/onboarding/domain/enums/emphasized-muscle.enum";
import type { FitnessLevel } from "src/modules/onboarding/domain/enums/fitness-level.enum";
import type { WorkoutGoal } from "src/modules/workout/workout-preference/domain/enums/workout-goal.enum";

export type GetMeOutput = {
  user: {
    id: string;
    name: string;
    email: string;
    profile: {
      id: string;
      biologicalSex: BiologicalSex;
      birthDate: Date;
      heightInCm: number;
      weightInKg: number;
      targetWeightInKg: number;
      fitnessLevel: FitnessLevel;
      timezone: string;
      createdAt: Date;
      updatedAt: Date;
    };
    workoutPreferences: {
      id: string;
      emphasizedMuscles: EmphasizedMuscle[];
      availableDaysPerWeek: number;
      availableTimePerDayInSeconds: number;
      goal: WorkoutGoal;
      createdAt: Date;
      updatedAt: Date;
    };
    dietPreferences: {
      id: string;
      goal: DietGoal;
      generationType: GenerationType;
      createdAt: Date;
      updatedAt: Date;
    };
  };
};
