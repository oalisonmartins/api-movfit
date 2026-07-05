import { IsDate, IsEnum, IsInt, IsString, IsTimeZone } from "class-validator";
import { TransformDate } from "src/common/decorators/transform-date.decorator";
import { BIOLOGICAL_SEXES, type BiologicalSex } from "../../domain/enums/biological-sex.enum";
import { FITNESS_LEVELS, type FitnessLevel } from "../../domain/enums/fitness-level.enum";
import { SetPersonalInfosInput, SetPersonalInfosOutput } from "../../application/types/set-personal-infos.type";

export class SetPersonalInfosRequestDto implements SetPersonalInfosInput {
  @IsEnum(BIOLOGICAL_SEXES)
  readonly biologicalSex: BiologicalSex;

  @IsDate()
  @TransformDate()
  readonly birthDate: Date;

  @IsEnum(FITNESS_LEVELS)
  readonly fitnessLevel: FitnessLevel;

  @IsInt()
  readonly heightInCm: number;

  @IsInt()
  readonly weightInKg: number;

  @IsInt()
  readonly targetWeightInKg: number;

  @IsTimeZone()
  @IsString()
  readonly timezone: string;
}

export class SetPersonalInfosResponseDto implements SetPersonalInfosOutput {
  readonly personalInfos: {
    readonly id: string;
    readonly birthDate: Date;
    readonly heightInCm: number;
    readonly weightInKg: number;
    readonly targetWeightInKg: number;
    readonly timezone: string;
    readonly fitnessLevel: FitnessLevel;
    readonly biologicalSex: BiologicalSex;
  };
}
