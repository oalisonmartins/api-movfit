import { IsEnum, IsOptional } from "class-validator";
import { DIET_GOALS, type DietGoal } from "src/modules/diet/domain/enums/diet-goal.enum";
import { GENERATION_TYPES, type GenerationType } from "src/modules/diet/domain/enums/generation-type.enum";

export class UpdateDietPreferenceRequestDto {
  @IsOptional()
  @IsEnum(DIET_GOALS)
  readonly goal?: DietGoal;

  @IsOptional()
  @IsEnum(GENERATION_TYPES)
  readonly generationType?: GenerationType;
}
