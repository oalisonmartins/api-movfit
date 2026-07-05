import { IsEnum, IsInt, IsOptional } from "class-validator";
import { FITNESS_LEVELS, type FitnessLevel } from "src/modules/onboarding/domain/enums/fitness-level.enum";
import { UpdateProfileInput, UpdateProfileOutput } from "../../application/types/update-profile.type";

export class UpdateProfileRequestDto implements UpdateProfileInput {
  @IsOptional()
  @IsInt()
  readonly heightInCm?: number;

  @IsOptional()
  @IsInt()
  readonly weightInKg?: number;

  @IsOptional()
  @IsInt()
  readonly targetWeightInKg?: number;

  @IsOptional()
  @IsEnum(FITNESS_LEVELS)
  readonly fitnessLevel?: FitnessLevel;
}

export class UpdateProfileResponseDto implements UpdateProfileOutput {
  readonly profile: {
    readonly id: string;
    readonly heightInCm: number;
    readonly weightInKg: number;
    readonly targetWeightInKg: number;
    readonly fitnessLeveL: FitnessLevel;
  };
}
