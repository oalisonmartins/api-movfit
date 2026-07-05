import { BiologicalSex } from "../../domain/enums/biological-sex.enum";
import { FitnessLevel } from "../../domain/enums/fitness-level.enum";

export type SetPersonalInfosInput = {
  biologicalSex: BiologicalSex;
  birthDate: Date;
  heightInCm: number;
  weightInKg: number;
  targetWeightInKg: number;
  timezone: string;
  fitnessLevel: FitnessLevel;
};

export type SetPersonalInfosOutput = {
  personalInfos: {
    id: string;
    birthDate: Date;
    heightInCm: number;
    weightInKg: number;
    targetWeightInKg: number;
    timezone: string;
    fitnessLevel: FitnessLevel;
    biologicalSex: BiologicalSex;
  };
};
