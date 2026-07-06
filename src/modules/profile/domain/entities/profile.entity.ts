import type { BiologicalSex } from "src/modules/onboarding/domain/enums/biological-sex.enum";
import type { FitnessLevel } from "src/modules/onboarding/domain/enums/fitness-level.enum";

export class Profile {
  readonly id: string;
  readonly weightInKg: number;
  readonly fitnessLevel: FitnessLevel;
  readonly targetWeightInKg: number;
  readonly heightInCm: number;
  readonly biologicalSex: BiologicalSex;
  readonly timezone: string;
  readonly birthDate: Date;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}
