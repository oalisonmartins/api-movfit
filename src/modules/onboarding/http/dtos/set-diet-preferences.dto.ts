import { IsEnum } from "class-validator";
import { DIET_GOALS, type DietGoal } from "../../../diet/domain/enums/diet-goal.enum";
import { GENERATION_TYPES, type GenerationType } from "../../../diet/domain/enums/generation-type.enum";
import { SetDietPreferencesInput, SetDietPreferencesOutput } from "../../application/types/set-diet-preferences.type";

export class SetDietPreferencesRequestDto implements SetDietPreferencesInput {
  @IsEnum(DIET_GOALS)
  readonly goal: DietGoal;

  @IsEnum(GENERATION_TYPES)
  readonly generationType: GenerationType;
}

export class SetDietPreferencesResponseDto implements SetDietPreferencesOutput {
  readonly dietPreferences: {
    readonly id: string;
    readonly dietGoal: DietGoal;
    readonly generationType: GenerationType;
  };
}
